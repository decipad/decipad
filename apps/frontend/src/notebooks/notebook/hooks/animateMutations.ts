const isHtmlElement = (node: Node): node is HTMLElement => {
  return node instanceof HTMLElement && !(node instanceof Text);
};

let initialized = false;
let animating = false;
let observer: MutationObserver;

const animatingNodes = new WeakMap<Node, true>();

const animate = (node: Node) => {
  if (isHtmlElement(node)) {
    if (animatingNodes.has(node)) {
      return;
    }
    animatingNodes.set(node, true);
    const beforeStyle = node.getAttribute('style');
    node.setAttribute(
      'style',
      'background-color: #f8ffb4; transition: background-color 0.5s ease-in-out'
    );
    setTimeout(() => {
      node.setAttribute(
        'style',
        'background-color: transparent; transition: background-color 0.5s ease-in-out'
      );
      setTimeout(() => {
        if (beforeStyle != null) {
          node.setAttribute('style', beforeStyle);
        } else {
          node.removeAttribute('style');
        }
        animatingNodes.delete(node);
      }, 500);
    }, 500);
  }
};

const animateParentNode = (node: Node) => {
  // if (isHtmlElement(node)) {
  animate(node);
  // }
};

const animateNodes = (nodes: NodeList) => {
  for (const node of nodes) {
    animate(node);
  }
};

const onMutation: MutationCallback = (mutations: MutationRecord[]) => {
  if (animating) {
    return;
  }
  animating = true;
  requestAnimationFrame(() => {
    try {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          animateNodes(mutation.addedNodes);
          // animateParentNode(mutation.target);
        } else if (
          mutation.type === 'characterData' &&
          mutation.target.parentElement
        ) {
          animateParentNode(mutation.target.parentElement);
        }
      }
    } catch (err) {
      console.error('Error animating mutation:', err);
    } finally {
      animating = false;
    }
  });
};

const observe = (root: Node) => {
  observer = new MutationObserver(onMutation);
  observer.observe(root, {
    subtree: true,
    // childList: true,
    attributes: false,
    characterData: true,
    // attributeFilter: ['data-slate-node'],
  });

  initialized = true;
};

const schedule = () => {
  setTimeout(() => {
    const editor = document.querySelector('[data-slate-editor="true"]');
    if (!editor) {
      schedule();
    } else {
      observe(editor);
    }
  }, 1000);
};

export const animateMutations = () => {
  if (initialized) {
    return;
  }
  schedule();
  initialized = true;
};

export const stopAnimatingMutations = () => {
  if (observer) {
    observer.disconnect();
  }
  initialized = false;
};
