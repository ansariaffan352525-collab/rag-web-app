import os
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate

DB_DIR = "./chroma_db"

def get_embeddings():
    return GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")

def get_vectorstore():
    return Chroma(persist_directory=DB_DIR, embedding_function=get_embeddings())

def index_document(file_path: str, file_type: str):
    try:
        if file_type == "application/pdf":
            loader = PyPDFLoader(file_path)
        elif file_type == "text/plain":
            loader = TextLoader(file_path, encoding='utf-8')
        else:
            raise ValueError(f"Unsupported file type: {file_type}")
        
        documents = loader.load()
        
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        splits = text_splitter.split_documents(documents)
        
        vectorstore = get_vectorstore()
        vectorstore.add_documents(splits)
        
        return True, "Indexed successfully"
    except Exception as e:
        return False, str(e)

def query_documents(query: str):
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2)
        vectorstore = get_vectorstore()
        retriever = vectorstore.as_retriever()
        
        system_prompt = (
            "You are a helpful and intelligent assistant. "
            "Use the following pieces of retrieved context to answer the question accurately. "
            "If the answer cannot be found in the context, clearly state that you don't know based on the provided documents. "
            "Context: \n\n"
            "{context}"
        )
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{input}"),
        ])
        
        question_answer_chain = create_stuff_documents_chain(llm, prompt)
        rag_chain = create_retrieval_chain(retriever, question_answer_chain)
        
        response = rag_chain.invoke({"input": query})
        return True, response.get("answer", "No answer generated.")
    except Exception as e:
        return False, str(e)
