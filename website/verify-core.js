export function expectedFingerprint(value){
 if(typeof value!=='string')return null;
 const v=value.trim().toLowerCase();
 return /^(?:sha256:)?[a-f0-9]{64}$/.test(v)?'sha256:'+v.replace(/^sha256:/,''):null;
}
export async function fingerprint(bytes,cryptoProvider=globalThis.crypto){
 if(!cryptoProvider?.subtle)throw Error('File hashing requires a secure browser context (HTTPS or localhost).');
 const hash=new Uint8Array(await cryptoProvider.subtle.digest('SHA-256',bytes));
 return 'sha256:'+Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
}
export async function verifyBytes(bytes,expected,cryptoProvider=globalThis.crypto){
 const normalized=expectedFingerprint(expected);
 if(!normalized)throw Error('Enter a complete SHA-256 fingerprint.');
 const actual=await fingerprint(bytes,cryptoProvider);
 return {expected:normalized,actual,matches:actual===normalized};
}
