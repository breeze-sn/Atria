export const guides = {
  'getting-started': {
    title: 'Run Atria locally',
    steps: 'To use a component in an existing React app, skip to Components and copy its source and CSS. To run the full workspace, install Git, Node.js 22.23.5 (the CI version) and npm, then run these commands in a terminal.',
    file: 'Terminal',
    code: `git clone https://github.com/breeze-sn/Atria.git
cd Atria
npm install
npm run dev`,
    result: 'Open the URL printed by Next.js (usually http://localhost:3000) and choose Explore Library. The library and Studio run without a database or a separate API server.',
  },
  foundations: {
    title: 'Apply a type scale',
    steps: 'In Foundations, open Typography → Modern Sans. Choose Copy CSS and paste the variables into your global stylesheet. Add this rule below them and apply class="article-title" to a heading.',
    file: 'global.css',
    code: `.article-title {
  font-size: var(--font-heading);
  font-weight: var(--font-weight-heading);
  line-height: var(--line-height-heading);
}`,
    result: 'The original preset gives you a 30px heading with weight 600 and line height 1.2. After editing the preset, copy the variables again to update your app.',
  },
  tokens: {
    title: 'Use a shared brand color',
    steps: 'In Tokens, select color.brand.primary and choose Copy selected CSS. Paste the :root block into your global stylesheet. The example below includes the default value so you can also try it directly.',
    file: 'global.css',
    code: `:root {
  --atria-color-brand-primary: #315FCE;
}

.product-link {
  color: var(--atria-color-brand-primary);
}`,
    result: 'Links with class="product-link" use the brand blue. The Tokens library adds the atria- prefix and replaces dots with hyphens. Use the CSS or JSON download for the entire collection of tokens.',
  },
  studio: {
    title: 'Render a Studio export',
    steps: 'Start with an empty project. Add a Button, set its layer name to Checkout and its text to Pay now. Save the project, then choose Export → React → Download. Put atria-design-system.jsx beside this file in your React app.',
    file: 'Cart.jsx',
    code: `import { Checkout } from './atria-design-system.jsx'

export default function Cart() {
  return <Checkout />
}`,
    result: 'Cart renders a styled Pay now button. Add your own payment handler. Studio generates static React components from layer names. CSS exports token variables, HTML exports basic text containers, and Tokens downloads project token JSON. Save stores projects in this browser.',
  },
}

export const examples = {
  button: {
    name: 'Button',
    api: 'children sets the label. variant accepts primary (default), secondary or ghost. disabled defaults to false. Other props pass through to the button.',
    jsx: '<Button type="button" variant="secondary" disabled>Saving…</Button>',
    result: 'A disabled secondary button displays Saving… and ignores clicks.',
  },
  input: {
    name: 'TextField',
    api: 'label names the input. error takes priority over hint and sets aria-invalid. Native input props include type, name and disabled.',
    jsx: '<TextField label="Email" type="email" error="Enter a valid email" />',
    result: 'The email input shows the error message. Your form supplies the validation logic.',
  },
  badge: {
    name: 'Badge',
    api: 'children supplies the text. tone accepts neutral (default), success or warning.',
    jsx: '<Badge tone="success">Published</Badge>',
    result: 'A success badge shows a dot and the text Published.',
  },
  card: {
    name: 'Card',
    api: 'title and description are optional. children supplies the body. The Interactive preview illustrates adding your own link or button.',
    jsx: '<Card title="Account" description="Manage your profile.">\n      <a href="/settings">Settings</a>\n    </Card>',
    result: 'An article groups a heading, description and settings link.',
  },
  avatar: {
    name: 'Avatar',
    api: 'Pass a nonempty name. size accepts sm, md (default) or lg for 28, 40 or 56 pixels.',
    jsx: '<Avatar name="Ada Lovelace" size="lg" />',
    result: 'A 56px circle displays AL with Ada Lovelace as its accessible name.',
  },
  navigation: {
    name: 'Navigation',
    api: 'items is an array of label and href pairs. active matches a label. Compact spacing is a preview option you can reproduce by reducing link padding in CSS.',
    jsx: '<Navigation active="Home" items={[\n      { label: "Home", href: "/" },\n      { label: "Help", href: "/help" }\n    ]} />',
    result: 'Home is marked as the current page. Supply paths that exist in your app.',
  },
  modal: {
    name: 'Dialog',
    api: 'Dialog takes no props and manages open and closed states internally. The copied starter needs focus trapping, Escape handling and focus restoration before production use.',
    jsx: '<Dialog />',
    result: 'Open dialog reveals a confirmation panel. Close or click the backdrop to dismiss it.',
  },
  dropdown: {
    name: 'SelectField',
    api: 'Pass label and an options array of value and label pairs. Native select props include defaultValue and disabled.',
    jsx: '<SelectField label="Plan" defaultValue="pro" options={[\n      { value: "free", label: "Free" },\n      { value: "pro", label: "Pro" }\n    ]} />',
    result: 'The native plan selector starts with Pro selected.',
  },
  tabs: {
    name: 'Tabs',
    api: 'tabs lists unique labels. active is the selected label and onChange receives the next label. Implement panel associations and arrow-key navigation before production use.',
    jsx: '<div>\n      <Tabs tabs={["Overview", "Activity"]} active={active} onChange={setActive} />\n      <p>{active === "Overview" ? "Project summary" : "Recent edits"}</p>\n    </div>',
    result: 'Choosing Activity updates the selected tab and displays Recent edits.',
  },
  checkbox: {
    name: 'Checkbox',
    api: 'label is the visible text. Use defaultChecked for an initial selection or checked with onChange for controlled state. Pass disabled to prevent changes.',
    jsx: '<Checkbox label="Weekly digest" defaultChecked />',
    result: 'The weekly digest starts checked and can be toggled.',
  },
}

export function usageCode(id) {
  const { name, jsx } = examples[id]
  const lines = []
  if (id === 'tabs') lines.push("import { useState } from 'react'")
  lines.push("import { " + name + " } from './" + name + ".jsx'", "import './" + name + ".css'", '', 'export default function Example() {')
  if (id === 'tabs') lines.push("  const [active, setActive] = useState('Overview')")
  return [...lines, '  return (', '    ' + jsx, '  )', '}'].join('\n')
}
