import { parseAst } from 'vite';

/** Static dependencies and literal dynamic imports in a flat Vite assets directory. */
export function chunkLinks(text){
  const imports = new Set(), dynamics = new Set();
  const nodes = [parseAst(text)];
  while (nodes.length){
    const node = nodes.pop();
    switch (node.type){
      case 'ImportDeclaration':
      case 'ExportNamedDeclaration':
      case 'ExportAllDeclaration':
      case 'ImportExpression': {
        const name = node.source?.value;
        if (typeof name === 'string' && name.startsWith('./') && name.endsWith('.js')){
          (node.type === 'ImportExpression' ? dynamics : imports).add(name.slice(2));
        }
      }
    }
    for (const value of Object.values(node)){
      if (Array.isArray(value)){
        for (const item of value) if (item?.type) nodes.push(item);
      } else if (value?.type) nodes.push(value);
    }
  }
  return { imports, dynamics };
}
