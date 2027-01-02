// Pure, dependency-free subset validator shared by browser and registry.
export function lintSkill(text, expectedName) {
  const errors=[];
  if(typeof text!=='string') return {errors:['Expected text.'],name:null,description:null};
  if(new TextEncoder().encode(text).length>65536) errors.push('Skill exceeds 64 KiB.');
  const normalized=text.replace(/\r\n/g,'\n');
  const match=normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
  if(!match) return {errors:[...errors,'Expected frontmatter delimited by --- followed by instructions.'],name:null,description:null};
  const fields=new Map();
  for(const line of match[1].split('\n')){
    const pair=line.match(/^(name|description): (.+)$/);
    if(!pair||fields.has(pair[1])){errors.push('Use exactly one plain-text name and description field.');continue;}
    fields.set(pair[1],pair[2]);
  }
  const name=fields.get('name')??null;
  const description=fields.get('description')??null;
  if(!name||name.length>64||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name))errors.push('Name must be lowercase kebab-case, 1–64 characters.');
  if(name&&/^(?:y|n|yes|no|on|off|true|false|null|~|[0-9][0-9-]*)$/i.test(name))errors.push('Use a name that is not an ambiguous YAML scalar.');
  if(expectedName&&name!==expectedName)errors.push('Name must match the registry slug.');
  if(!description||description.length>500||description.trim()!==description||/[\x00-\x1f\x7f-\x9f\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/.test(description))errors.push('Description must be plain text, 1–500 characters.');
  // This intentionally supports a smaller format than full YAML.
  if(description&&(/[:][ \t]/.test(description)||description.endsWith(':')||/[ \t]#/.test(description)||/^[!&*{}\[\],>|%@\x60"'#?]/.test(description)||/^[-:](?:[ \t]|$)/.test(description)))errors.push('Use a simple unquoted description without YAML syntax.');
  if(description&&/^(?:y|n|yes|no|on|off|true|false|null|~|[-+]?(?:\d[\d.eE+_-]*|\.\d[\d.eE+_-]*|\.(?:inf|nan))|0[xXoObB][0-9a-fA-F_]+|\d{4}-\d{2}-\d{2})$/i.test(description))errors.push('Description must not be an ambiguous YAML scalar.');
  if(!match[2].trim())errors.push('Instructions cannot be empty.');
  return {errors,name,description,normalized};
}
