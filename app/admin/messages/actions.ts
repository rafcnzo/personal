'use server'

import { adminAction, int, throwIf } from '@/utils/admin-action'

export async function markAsRead(id: number) {
  return adminAction('Pesan ditandai sudah dibaca', async (supabase) => {
    throwIf((await supabase.from('messages').update({ is_read: true }).eq('id', int(id, 'ID pesan'))).error)
  })
}

export async function deleteMessage(id: number) {
  return adminAction('Pesan dihapus', async (supabase) => {
    throwIf((await supabase.from('messages').delete().eq('id', int(id, 'ID pesan'))).error)
  })
}
