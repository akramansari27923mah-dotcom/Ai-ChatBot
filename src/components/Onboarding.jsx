import { useState, useEffect, useRef } from "react"
import Models from './Models.json'

const Onboarding = () => {
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('')
    const [errro, setError] = useState('');
    const [isLoader, setLoader] = useState(false)
    const [aiReady, setAiReady] = useState(false)
    const [selectedModel, setSelectedModel] = useState('gpt-4o')
    const messageEndRef = useRef(null)

    useEffect(() => {
        const checkReady = setInterval(() => {
            if (window.puter?.ai?.chat) {
                setAiReady(true)
                clearInterval(checkReady)
            }
        }, 300);

        return () => clearInterval(checkReady)
    }, [])

    useEffect(() => {
        messageEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        });
    }, [messages])

    const addMessage = (content, isUser) => {
        setMessages((prev) => [...prev, {
            content,
            isUser,
            id: Date.now()
        }])
    }

   const sendMessage = async () => {
    const message = inputValue.trim();
    if (!message || !aiReady) return;

    addMessage(message, true);
    setInputValue('');
    setLoader(true);

    try {
        const conversation = [
            {
                role: 'system',
                content: 'You are a helpful assistant'
            },
            ...messages.map((msg) => ({
                role: msg.isUser ? 'user' : 'assistant',
                content: msg.content,
            })),
            {
                role: 'user',
                content: message
            }
        ];

        const response = await window.puter.ai.chat(conversation, {
            module: selectedModel
        });

        const reply =
            typeof response === 'string'
                ? response
                : response?.message?.content || 'No reply message';

        addMessage(reply, false);
    } catch (err) {
        console.log(err.message);
        setError(err.message)
    } finally {
        setLoader(false);
    }
};


    const hendalKeyPresss = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage()
        };
    };
    const hendalModelChange = (e) => {
        const newModel = e.target.value
        setSelectedModel(newModel)

        const model = Models.find((m) => m.id === newModel)
        addMessage(`🔄 Switched to ${model.name} ${model.provider}`, false)
    };

    const currentModel = Models.find((m) => m.id === selectedModel) || Models[0]


    return (
      
        <div className="flex justify-center flex-col w-full bg min-h-screen items-center p-4 gap-5">

            <h1 className="text-white md:text-3xl text-2xl font-bold">
                <i className="ri-robot-2-line mr-2"></i>
                Multipal-Models AI Chat
            </h1>

            <div className="flex gap-5 items-center flex-col">

                <div className={`px-4 py-2 rounded-full ${aiReady ? 'text-green-600 bg-green-700/50 border border-green-600/50' : 'text-yellow-500 bg-yellow-700/40 border border-yellow-600'
                    }`}>
                    {
                        aiReady ? '🟢 Ai Ready' : '🟡 Watting for Ai...'
                    }
                </div>

                <div className="flex items-center gap-5">
                    <span className="text-sm text-white">Models:</span>

                    <select
                        value={selectedModel}
                        onChange={hendalModelChange}
                        disabled={!aiReady}
                        className="bg-amber-800 disabled:opacity-80 shadow-xl shadow-amber-700 text-sm font-semibold outline-none opacity-100 px-4 py-2 rounded-lg text-white"
                    >
                        {
                            Models.map((models) => (
                                <option
                                    key={models.id}
                                    value={models.id}
                                >
                                    {models.name}
                                    ({models.provider})
                                </option>
                            ))
                        }
                    </select>
                </div>
            </div>

            <div className="w-full max-w-lg p-5 bg-amber-600 rounded-2xl shadow">

                <div className="bg-amber-900/70 mb-4 flex justify-center text-white backdrop-blur-md p-2 rounded-sm">
                    <span>
                        Currently using : {currentModel.name} ({currentModel.provider})
                    </span>
                </div>

                <div className="h-96 hide-scrollbar flex flex-col gap-3 overflow-y-auto w-full bg-black/50 shadow-2xl rounded-md border border-black/40 p-2">
                    {
                        messages.length === 0 && (
                            <div className="flex flex-col mt-40 text-white/80 justify-center items-center">
                                👋 Start to conversation by typing a message bellow

                                <br />

                                <span className="text-xs text-white/50 ">
                                    Try different Ai models to see how they respond!
                                </span>
                            </div>
                        )
                    }


                    {
                        messages.map((msg) => (
                            <div key={msg.id}
                                className={`px-4 py-2 rounded-2xl text-wrap  ${msg.isUser ? 'bg-amber-600/50 text-end text-white ' : 'bg-black/70 text-white max-w-[80%] '
                                    }`}>

                                <div className="whitespace-pre-wrap text-sm">
                                    {msg.content}
                                </div>
                            </div>
                        ))
                    }

                    {
                        isLoader && (
                            <div className="px-4 py-2 text-white rounded-2xl bg-amber-500/70 ">
                                <div className="flex gap-2 items-center animate-pulse">
                                    <div className="animate-spin border rounded-full border-t-white border-white/30 w-6 h-6"></div>
                                    <div>
                                        {currentModel.name} is thinking...
                                    </div>
                                </div>
                            </div>
                        )
                    }
                    <div ref={messageEndRef}></div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row mt-4">
                    <input
                        onChange={(e) => setInputValue(e.target.value)}
                        value={inputValue}
                        onKeyDown={hendalKeyPresss}
                        disabled={!aiReady || isLoader}
                        placeholder={aiReady ? `ask ${currentModel.name} anything...` : 'Wating for ai...'}
                        className="outline-none flex-1 py-2 px-4 text-white w-full border-black/50 rounded-full bg-black/50 border disabled:opacity-80 opacity-100"
                        type="text" />

                    <button
                        onClick={sendMessage}
                        disabled={!aiReady || isLoader || !inputValue.trim()}
                        className="px-4 py-2 rounded-lg cursor-pointer bg-amber-400 shadow text-white disabled:opacity-80 opacity-100 disabled:cursor-not-allowed ">
                        {
                            isLoader ? (
                                <div className="flex gap-2 items-center">
                                    <div className="animate-spin border rounded-full border-t-white border-white/30 w-6 h-6"></div>
                                    Sending...
                                </div>
                            )
                                :
                                (
                                    'Send'
                                )
                        }
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Onboarding