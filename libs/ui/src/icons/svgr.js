const template = (variables, { tpl }) => {
  // eslint-disable-next-line no-param-reassign
  variables.componentName = `${variables.componentName.slice(3)}Icon`;

  return tpl`
${variables.imports};

${variables.interfaces}

export const ${variables.componentName} = (${variables.props}) => {
  ${variables.jsx};
};
  `;
};

module.exports = template;
