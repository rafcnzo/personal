'use server'

import { adminAction, int, oneOf, text, throwIf } from '@/utils/admin-action'

function experienceFields(form: FormData) {
  return {
    title: text(form, 'title', 'Posisi', { required: true }),
    company: text(form, 'company', 'Perusahaan atau organisasi', { required: true }),
    start_date: text(form, 'start_date', 'Mulai', { required: true, max: 40 }),
    end_date: text(form, 'end_date', 'Selesai', { required: true, max: 40 }),
    description: text(form, 'description', 'Deskripsi', { max: 5000 }),
    type: oneOf(form, 'type', 'Kategori', ['Work', 'Organization']),
  }
}

export async function createExperience(form: FormData) {
  return adminAction('Riwayat ditambahkan', async (supabase) => {
    throwIf((await supabase.from('experiences').insert(experienceFields(form))).error)
  })
}

export async function updateExperience(form: FormData) {
  return adminAction('Riwayat diperbarui', async (supabase) => {
    const id = int(form.get('id'), 'ID riwayat')
    throwIf((await supabase.from('experiences').update(experienceFields(form)).eq('id', id)).error)
  })
}

export async function deleteExperience(id: number) {
  return adminAction('Riwayat dihapus', async (supabase) => {
    throwIf((await supabase.from('experiences').delete().eq('id', int(id, 'ID riwayat'))).error)
  })
}
