'use server'

import { adminAction, int, oneOf, text, throwIf } from '@/utils/admin-action'

function skillFields(form: FormData) {
  return {
    name: text(form, 'name', 'Nama keahlian', { required: true, max: 80 }),
    category: oneOf(form, 'category', 'Kategori', ['Hard Skill', 'Soft Skill']),
    percentage: int(form.get('percentage'), 'Tingkat kemahiran', 1, 100),
  }
}

export async function createSkill(form: FormData) {
  return adminAction('Keahlian ditambahkan', async (supabase) => {
    throwIf((await supabase.from('skills').insert(skillFields(form))).error)
  })
}

export async function updateSkill(form: FormData) {
  return adminAction('Keahlian diperbarui', async (supabase) => {
    const id = int(form.get('id'), 'ID keahlian')
    throwIf((await supabase.from('skills').update(skillFields(form)).eq('id', id)).error)
  })
}

export async function deleteSkill(id: number) {
  return adminAction('Keahlian dihapus', async (supabase) => {
    throwIf((await supabase.from('skills').delete().eq('id', int(id, 'ID keahlian'))).error)
  })
}
