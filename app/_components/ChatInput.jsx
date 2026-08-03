import { Button } from '@/components/ui/button'
import { Mic, Paperclip, Send } from 'lucide-react'
import React from 'react'
import AIMultiModels from './AIMultiModels'

function ChatInput() {
  return (
    <div className="relative min-h-screen">
        {/* page content */}
        <div>
            <AIMultiModels/>
        </div>
        {/* Fixed Chat Input */}
        <div className="fixed bottom-0 left-0 w-full flex justify-center px-4 pb-4">
            <div className="w-full border rounded-xl shadow-md max-w-2xl p-4">
                <input type="text" placeholder="Type your message..." 
                className='border-0 outline-none'/>
                <div className="mt-3 flex justify-between items-center">
                    <Button variant='ghost' className='' size='icon'>
                        <Paperclip className='w-5 h-5'/>
                    </Button>
                    <div className="flex gap-5">
                        <Button variant='ghost' className='' size='icon'>
                            <Mic className='w-5 h-5'/>
                        </Button>
                        <Button className='' size='icon'>
                            <Send className='w-5 h-5 '/>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default ChatInput