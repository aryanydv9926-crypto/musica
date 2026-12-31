import { AudioLines, Drum, Guitar, KeyboardMusic, Waves, Wind, Bell, Church, Music, Music2, Speaker } from 'lucide-react'

export const INSTRUMENTS = [
  { id: 'piano', name: 'Grand Piano', family: 'Keys', icon: KeyboardMusic, detail: 'Warm, full-range acoustic tone.', gesture: 'Tap a finger downward to strike a key.' },
  { id: 'synth', name: 'Aurora Synth', family: 'Synth', icon: AudioLines, detail: 'Wide detuned lead with a soft tail.', gesture: 'Raise your hand to climb in pitch.' },
  { id: 'pad', name: 'Deep Pad', family: 'Synth', icon: Waves, detail: 'Slow swelling chords for backgrounds.', gesture: 'Hold an open palm to sustain.' },
  { id: 'guitar', name: 'Nylon Guitar', family: 'Strings', icon: Guitar, detail: 'Mellow plucked strings.', gesture: 'Sweep sideways to strum.' },
  { id: 'flute', name: 'Air Flute', family: 'Wind', icon: Wind, detail: 'Breathy solo voice.', gesture: 'Open your fingers to add breath.' },
  { id: 'organ', name: 'Church Organ', family: 'Keys', icon: Church, detail: 'Full, steady organ tone.', gesture: 'Hold your hand still to sustain.' },
  { id: 'strings', name: 'String Ensemble', family: 'Strings', icon: Music, detail: 'Wide, warm orchestral sound.', gesture: 'Move slowly for smooth changes.' },
  { id: 'bells', name: 'Crystal Bells', family: 'Percussion', icon: Bell, detail: 'Bright ringing notes.', gesture: 'Move to a new note to ring it.' },
  { id: 'marimba', name: 'Marimba', family: 'Percussion', icon: Music2, detail: 'Short wooden knock.', gesture: 'Move to a new note to strike it.' },
  { id: 'bass', name: 'Deep Bass', family: 'Synth', icon: Speaker, detail: 'Low plucked bass.', gesture: 'Raise your hand to climb in pitch.' },
  { id: 'drums', name: 'Studio Kit', family: 'Percussion', icon: Drum, detail: 'Tight kick, snare and hats.', gesture: 'Flick your wrist to hit a pad.' },
]

// Sample progression used to animate the preview
export const PROGRESSION = [
  { chord: 'Am', notes: ['A', 'C', 'E'] },
  { chord: 'F', notes: ['F', 'A', 'C'] },
  { chord: 'C', notes: ['C', 'E', 'G'] },
  { chord: 'G', notes: ['G', 'B', 'D'] },
]

const chord = (name, notes) => ({ chord: name, notes: notes.split(' ') })
const Am = chord('Am', 'A C E')
const F = chord('F', 'F A C')
const C = chord('C', 'C E G')
const G = chord('G', 'G B D')
const Dm = chord('Dm', 'D F A')
const Em = chord('Em', 'E G B')

// scale: notes for the right hand, low to high. chords: for the left hand.
export const TUNES = [
  { id: 'dreamy', name: 'Dreamy', scale: ['C', 'D', 'E', 'G', 'A'], chords: PROGRESSION },
  { id: 'happy', name: 'Happy pop', scale: ['C', 'D', 'E', 'F', 'G', 'A', 'B'], chords: [C, G, Am, F] },
  { id: 'sad', name: 'Sad', scale: ['A', 'B', 'C', 'E', 'F'], chords: [Am, Dm, Em, Am] },
  { id: 'eastern', name: 'Eastern', scale: ['E', 'F', 'A', 'B', 'C'], chords: [Em, F, Dm, Em] },
  { id: 'chill', name: 'Chill', scale: ['C', 'E', 'G', 'A', 'B'], chords: [F, Em, Dm, C] },
  { id: 'blues', name: 'Blues', scale: ['A', 'C', 'D', 'E', 'G'], chords: [Am, Dm, Am, Em] },
  { id: 'japan', name: 'Japanese', scale: ['B', 'C', 'E', 'F', 'A'], chords: [Em, Am, F, Em] },
  { id: 'folk', name: 'Folk', scale: ['G', 'A', 'B', 'D', 'E'], chords: [G, C, Em, G] },
]

export const SAMPLE_TAKES = [
  { id: 3, name: 'Evening progression', instrument: 'Aurora Synth', seconds: 94, date: '26 Dec' },
  { id: 2, name: 'Left hand chords', instrument: 'Deep Pad', seconds: 137, date: '24 Dec' },
  { id: 1, name: 'First melody', instrument: 'Grand Piano', seconds: 48, date: '21 Dec' },
]

export const GESTURES = [
  { hand: 'left', action: 'Raise or lower', result: 'Changes the chord' },
  { hand: 'left', action: 'Make a fist', result: 'Mutes the chord' },
  { hand: 'right', action: 'Raise or lower', result: 'Changes the note' },
  { hand: 'right', action: 'Pinch wider or closer', result: 'Sets the volume' },
  { hand: 'both', action: 'Show two open palms', result: 'Starts or stops a recording' },
]

export const formatTime = (total) => {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}
