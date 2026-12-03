// Lets any part of a page ask that page's music player to play a Spotify URI (see Music.jsx).
export const PLAY_EVENT = 'afif:play'
export const playOnPage = (mood, uri) => window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: { mood, uri } }))
