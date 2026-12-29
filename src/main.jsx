// /private/* keeps the old Tailwind app (the private resume page); every other path is the redesigned portfolio.
// A page opened while a new version goes live asks for code files that were just replaced, and would stay blank:
// load it again, once (the time in sessionStorage stops a loop if the files really are missing).
const fresh = (loading) => loading.catch((err) => {
  const last = +sessionStorage.getItem('reloaded') || 0
  if (Date.now() - last < 60000) throw err
  sessionStorage.setItem('reloaded', Date.now())
  setTimeout(() => location.reload(), 1000)
  return new Promise(() => {})
})
;(async () => {
  if (location.pathname.startsWith('/private')) {
    await fresh(import('./index.css'))
    const [{ createRoot }, { default: App }] = await fresh(Promise.all([import('react-dom/client'), import('./App.jsx')]))
    createRoot(document.getElementById('root')).render(<App />)
  } else {
    const { default: mount } = await fresh(import('./site/mount.jsx'))
    await mount()
  }
})()
export {}   // an ES module marker: Vite 8 treats a file with no import or export as a script
