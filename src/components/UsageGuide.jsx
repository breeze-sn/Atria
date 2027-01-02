import { useState } from 'react'
import { Link } from 'react-router-dom'
import { library } from '../data/componentLibrary.js'
import { guides, examples, usageCode } from '../data/usageGuides.js'

function Snippet({ file, code }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Copied')
    } catch {
      setMessage('Clipboard unavailable. Select the code below and copy it manually.')
    }
  }
  return (
    <div className="guide-snippet">
      <div>
        <strong>{file}</strong>
        <span role="status">{message}</span>
        <button type="button" aria-label={'Copy ' + file} onClick={copy}>Copy</button>
      </div>
      <pre tabIndex={0} aria-label={file}><code>{code}</code></pre>
    </div>
  )
}

function ComponentGuide({ componentId }) {
  const item = library.find(entry => entry.id === componentId) || library[0]
  const example = examples[item.id]
  const [view, setView] = useState('Example')
  const files = {
    Example: ['Example.jsx', usageCode(item.id)],
    React: [example.name + '.jsx', item.code],
    CSS: [example.name + '.css', item.css],
  }
  const [file, code] = files[view]
  return (
    <>
      <h3>Use a component in React</h3>
      <p>Save the React and CSS snippets as the files shown, then add Example.jsx in the same folder. Render &lt;Example /&gt; in your app. No Atria package is required. In a React Server Components project, put interactive examples behind a client boundary.</p>
      <nav className="guide-options" aria-label="Component examples">
        {library.map(entry => (
          <Link key={entry.id} to={'#components/' + entry.id} aria-current={entry === item ? 'true' : undefined}>{entry.name}</Link>
        ))}
      </nav>
      <h4>{item.name}</h4>
      <p>{example.api}</p>
      <div className="guide-options" role="group" aria-label="Snippet file">
        {Object.keys(files).map(name => (
          <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>
        ))}
      </div>
      <Snippet key={item.id + file} file={file} code={code} />
      <p><strong>Expected result</strong> · {example.result}</p>
    </>
  )
}

export default function UsageGuide({ id, componentId }) {
  const guide = guides[id]
  return (
    <div className="usage-guide">
      {id === 'components' ? <ComponentGuide componentId={componentId} /> : (
        <>
          <h3>{guide.title}</h3>
          <p>{guide.steps}</p>
          <Snippet file={guide.file} code={guide.code} />
          <p><strong>Expected result</strong> · {guide.result}</p>
        </>
      )}
    </div>
  )
}
