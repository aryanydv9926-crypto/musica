import { createClient } from '@supabase/supabase-js'

// The publishable key is meant to be public; row level security protects the data
export const supabase = createClient(
  'https://nebfkqlyrcxlmdftsmgn.supabase.co',
  'sb_publishable_-oBDC6BjKM5TQ0pHXEm-LQ_yVdtBoSt',
)

export const currentUser = async () => (await supabase.auth.getSession()).data.session?.user

const check = ({ data, error }) => {
  if (error) throw error
  return data
}
const bucket = () => supabase.storage.from('takes')
const pathFor = (user, id) => `${user.id}/${id}`

export async function cloudLoad(user) {
  const rows = check(await supabase.from('takes').select('*').order('created_at', { ascending: false }))
  return Promise.all(
    rows.filter((r) => r.audio_path).map(async (r) => ({
      id: Number(r.audio_path.split('/')[1]),
      name: r.name,
      instrument: r.instrument,
      seconds: r.seconds,
      date: new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      blob: check(await bucket().download(pathFor(user, r.audio_path.split('/')[1]))),
    })),
  )
}

export async function cloudSave(user, take) {
  const path = pathFor(user, take.id)
  check(await bucket().upload(path, take.blob, { contentType: take.blob.type }))
  const { name, instrument, seconds } = take
  check(await supabase.from('takes').insert({ name, instrument, seconds, audio_path: path }))
}

export async function cloudRemove(user, id) {
  const path = pathFor(user, id)
  check(await bucket().remove([path]))
  check(await supabase.from('takes').delete().eq('audio_path', path))
}
