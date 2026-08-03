import { Progress } from '@/components/ui/progress'
import React from 'react'

function UsageCreateProgress() {
  return (
    <div className='p-3 border rounded-2xl mb-5 flex flex-col gap-2'>
        <h2 className='font-bold text-xl'>Free Plan</h2>
        <p className='text-gray-400 '>Usage: 0/5</p>
        <Progress value={33} />
    </div>
  )
}

export default UsageCreateProgress