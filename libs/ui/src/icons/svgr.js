// customTemplate.js

// eslint-disable-next-line no-shadow
function template({ template }, opts, { componentName, jsx }) {
  const typeScriptTpl = template.smart({ plugins: ['typescript'] });
  return typeScriptTpl.ast`
    import * as React from 'react';
    export const ${componentName} = (props) => (
      <svg {...props}>
        <title>${componentName}</title>
        ${jsx}
      </svg>
    );
  `;
}

module.exports = template;
