import { createECDH, randomBytes } from 'node:crypto';
import { blake2b } from '@noble/hashes/blake2.js';
// bech32m encode
const CHARSET='qpzry9x8gf2tvdw0s3jn54khce6mua7l';
function polymod(v){const G=[0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3];let c=1;for(const x of v){const b=c>>25;c=((c&0x1ffffff)<<5)^x;for(let i=0;i<5;i++)if((b>>i)&1)c^=G[i];}return c;}
function hrpExpand(h){const r=[];for(const ch of h)r.push(ch.charCodeAt(0)>>5);r.push(0);for(const ch of h)r.push(ch.charCodeAt(0)&31);return r;}
function convertBits(data,from,to,pad=true){let acc=0,bits=0;const ret=[];const maxv=(1<<to)-1;for(const v of data){acc=(acc<<from)|v;bits+=from;while(bits>=to){bits-=to;ret.push((acc>>bits)&maxv);}}if(pad&&bits>0)ret.push((acc<<(to-bits))&maxv);return ret;}
function bech32m(hrp,payload){const data=convertBits(payload,8,5);const pm=polymod([...hrpExpand(hrp),...data,0,0,0,0,0,0])^0x2bc830a3;const chk=[];for(let i=0;i<6;i++)chk.push((pm>>(5*(5-i)))&31);return hrp+'1'+[...data,...chk].map(d=>CHARSET[d]).join('');}
const ecdh=createECDH('secp256k1'); ecdh.generateKeys();
const priv=ecdh.getPrivateKey(); const pub=ecdh.getPublicKey(null,'compressed');
const hash=blake2b(pub,{dkLen:32,personalization:new TextEncoder().encode('ckb-default-hash')});
const args=hash.slice(0,20);
const codeHash=Buffer.from('9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8','hex');
const payload=Buffer.concat([Buffer.from([0x00]),codeHash,Buffer.from([0x01]),Buffer.from(args)]);
console.log(JSON.stringify({priv:priv.toString('hex'),address:bech32m('ckt',payload),args:Buffer.from(args).toString('hex')}));
