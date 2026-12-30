var Od="188",ps={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ms={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Bd=0,Cc=1,zd=2;var Aa=1,Ko=2,Cr=3,wi=0,En=1,xt=2,Vs=0,Ra=1,Ic=2,Pc=3,Lc=4,Jo=5;var Ir=100,kd=101,Hd=102,Gd=103,Vd=104,jo=200,Pr=201,Wd=202,Xd=203,qd=204,$d=205,Yd=206,Zd=207,Kd=208,Jd=209,jd=210,Qd=211,ef=212,tf=213,nf=214,sf=0,rf=1,af=2,Dc=3,of=4,lf=5,cf=6,hf=7,uf=0,df=1,ff=2,Ei=0,Nc=1,Uc=2,Fc=3,Oc=4,Bc=5,zc=6,Ca=7;var Ws=301,gs=302,Ia=303,Pa=304,Ti=1000,Lr=1001,Qo=1002,Tn=1003,Dr=1004;var La=1005;var an=1006,el=1007;var ui=1008;var di=1009,pf=1010,mf=1011,Da=1012,kc=1013,_s=1014,fi=1015,Qn=1016,Hc=1017,Gc=1018,Xs=1020,gf=35902,_f=35899,xf=1021,yf=1022,pi=1023,qs=1026,Ki=1027,vf=1028,Vc=1029,$s=1030,Wc=1031;var Xc=1033,tl=33776,nl=33777,il=33778,sl=33779,qc=35840,$c=35841,Yc=35842,Zc=35843,Kc=36196,Jc=37492,jc=37496,Qc=37488,eh=37489,rl=37490,th=37491,nh=37808,ih=37809,sh=37810,rh=37811,ah=37812,oh=37813,lh=37814,ch=37815,hh=37816,uh=37817,dh=37818,fh=37819,ph=37820,mh=37821,gh=36492,_h=36494,xh=36495,yh=36283,vh=36284,al=36285,Mh=36286;var Sh=2300,ol=2301;var bh=0,Na=1,Nr=2;var Ua=3201;var wh=0,Mf=1,Ji="",xs="srgb",zn="srgb-linear",Eh="linear",Ut="srgb";var Sf=512,bf=513,wf=514,Th=515,Ef=516,Tf=517,Ah=518,Rh=519;var Fa=35048;var Ch="300 es",Ih=2000;function Ym(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}var Zm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};if(typeof Float16Array<"u")Zm.Float16Array=Float16Array;function Km(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Ar(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function Af(){let e=Ar("canvas");return e.style.display="block",e}var Vu={},Rr=null;function Ta(...e){let t="THREE."+e.shift();if(Rr)Rr("log",t,...e);else console.log(t,...e)}function Rf(e){let t=e[0];if(typeof t==="string"&&t.startsWith("TSL:")){let n=e[1];if(n&&n.isStackTrace)e[0]+=" "+n.getLocation();else e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function ze(...e){e=Rf(e);let t="THREE."+e.shift();if(Rr)Rr("warn",t,...e);else{let n=e[0];if(n&&n.isStackTrace)console.warn(n.getError(t));else console.warn(t,...e)}}function $e(...e){e=Rf(e);let t="THREE."+e.shift();if(Rr)Rr("error",t,...e);else{let n=e[0];if(n&&n.isStackTrace)console.error(n.getError(t));else console.error(t,...e)}}function Jn(...e){let t=e.join(" ");if(t in Vu)return;Vu[t]=!0,ze(...e)}function Cf(e,t,n){return new Promise(function(i,s){function r(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:s();break;case e.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var If={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class Ai{addEventListener(e,t){if(this._listeners===void 0)this._listeners={};let n=this._listeners;if(n[e]===void 0)n[e]=[];if(n[e].indexOf(t)===-1)n[e].push(t)}hasEventListener(e,t){let n=this._listeners;if(n===void 0)return!1;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);if(s!==-1)i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}}var bn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wu=1234567,Sa=Math.PI/180,Hs=180/Math.PI;function Ri(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(bn[e&255]+bn[e>>8&255]+bn[e>>16&255]+bn[e>>24&255]+"-"+bn[t&255]+bn[t>>8&255]+"-"+bn[t>>16&15|64]+bn[t>>24&255]+"-"+bn[n&63|128]+bn[n>>8&255]+"-"+bn[n>>16&255]+bn[n>>24&255]+bn[i&255]+bn[i>>8&255]+bn[i>>16&255]+bn[i>>24&255]).toLowerCase()}function Qe(e,t,n){return Math.max(t,Math.min(n,e))}function Ph(e,t){return(e%t+t)%t}function Jm(e,t,n,i,s){return i+(e-t)*(s-i)/(n-t)}function jm(e,t,n){if(e!==t)return(n-e)/(t-e);else return 0}function ba(e,t,n){return(1-n)*e+n*t}function Qm(e,t,n,i){return ba(e,t,1-Math.exp(-n*i))}function e0(e,t=1){return t-Math.abs(Ph(e,t*2)-t)}function t0(e,t,n){if(e<=t)return 0;if(e>=n)return 1;return e=(e-t)/(n-t),e*e*(3-2*e)}function n0(e,t,n){if(e<=t)return 0;if(e>=n)return 1;return e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10)}function i0(e,t){return e+Math.floor(Math.random()*(t-e+1))}function s0(e,t){return e+Math.random()*(t-e)}function r0(e){return e*(0.5-Math.random())}function a0(e){if(e!==void 0)Wu=e;let t=Wu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function o0(e){return e*Sa}function l0(e){return e*Hs}function c0(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function h0(e){return Math.pow(2,Math.ceil(Math.log2(e)))}function Oa(e){return Math.pow(2,Math.floor(Math.log2(e)))}function u0(e,t,n,i,s){let{cos:r,sin:a}=Math,o=r(n/2),l=a(n/2),c=r((t+i)/2),h=a((t+i)/2),u=r((t-i)/2),d=a((t-i)/2),f=r((i-t)/2),_=a((i-t)/2);switch(s){case"XYX":e.set(o*h,l*u,l*d,o*c);break;case"YZY":e.set(l*d,o*h,l*u,o*c);break;case"ZXZ":e.set(l*u,l*d,o*h,o*c);break;case"XZX":e.set(o*h,l*_,l*f,o*c);break;case"YXY":e.set(l*f,o*h,l*_,o*c);break;case"ZYZ":e.set(l*_,l*f,o*h,o*c);break;default:ze("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ll(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Lh(e,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return e;let n=ll(t);if(n===void 0)throw Error("THREE.MathUtils: Invalid component type.");return Math.max(e/n,-1)}function Dh(e,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return e;let n=ll(t);if(n===void 0)throw Error("THREE.MathUtils: Invalid component type.");return Math.round(e*n)}var Wt={DEG2RAD:Sa,RAD2DEG:Hs,generateUUID:Ri,clamp:Qe,euclideanModulo:Ph,mapLinear:Jm,inverseLerp:jm,lerp:ba,damp:Qm,pingpong:e0,smoothstep:t0,smootherstep:n0,randInt:i0,randFloat:s0,randFloatSpread:r0,seededRandom:a0,degToRad:o0,radToDeg:l0,isPowerOfTwo:c0,ceilPowerOfTwo:h0,floorPowerOfTwo:Oa,setQuaternionFromProperEuler:u0,normalize:Dh,denormalize:Lh};class _e{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ft{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,a){let o=n[i+0],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r+0],d=s[r+1],f=s[r+2],_=s[r+3];if(h!==_||o!==u||l!==d||c!==f){let x=o*u+l*d+c*f+h*_;if(x<0)u=-u,d=-d,f=-f,_=-_,x=-x;let p=1-a;if(x<0.9995){let m=Math.acos(x),v=Math.sin(m);p=Math.sin(p*m)/v,a=Math.sin(a*m)/v,o=o*p+u*a,l=l*p+d*a,c=c*p+f*a,h=h*p+_*a}else{o=o*p+u*a,l=l*p+d*a,c=c*p+f*a,h=h*p+_*a;let m=1/Math.sqrt(o*o+l*l+c*c+h*h);o*=m,l*=m,c*=m,h*=m}}e[t]=o,e[t+1]=l,e[t+2]=c,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,r){let a=n[i],o=n[i+1],l=n[i+2],c=n[i+3],h=s[r],u=s[r+1],d=s[r+2],f=s[r+3];return e[t]=a*f+c*h+o*d-l*u,e[t+1]=o*f+c*u+l*h-a*d,e[t+2]=l*f+c*d+a*u-o*h,e[t+3]=c*f-a*h-o*u-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let{_x:n,_y:i,_z:s,_order:r}=e,a=Math.cos,o=Math.sin,l=a(n/2),c=a(i/2),h=a(s/2),u=o(n/2),d=o(i/2),f=o(s/2);switch(r){case"XYZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"YXZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"ZXY":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"ZYX":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"YZX":this._x=u*c*h+l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h-u*d*f;break;case"XZY":this._x=u*c*h-l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h+u*d*f;break;default:ze("Quaternion: .setFromEuler() encountered an unknown order: "+r)}if(t===!0)this._onChangeCallback();return this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10],u=n+a+h;if(u>0){let d=0.5/Math.sqrt(u+1);this._w=0.25/d,this._x=(c-o)*d,this._y=(s-l)*d,this._z=(r-i)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(c-o)/d,this._x=0.25*d,this._y=(i+r)/d,this._z=(s+l)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(s-l)/d,this._x=(i+r)/d,this._y=0.25*d,this._z=(o+c)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(r-i)/d,this._x=(s+l)/d,this._y=(o+c)/d,this._z=0.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;if(n<0.00000001)if(n=0,Math.abs(e.x)>Math.abs(e.z))this._x=-e.y,this._y=e.x,this._z=0,this._w=n;else this._x=0,this._y=-e.z,this._z=e.y,this._w=n;else this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n;return this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();if(e===0)this._x=0,this._y=0,this._z=0,this._w=1;else e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e;return this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let{_x:n,_y:i,_z:s,_w:r}=e,a=t._x,o=t._y,l=t._z,c=t._w;return this._x=n*c+r*a+i*l-s*o,this._y=i*c+r*o+s*a-n*l,this._z=s*c+r*l+n*o-i*a,this._w=r*c-n*a-i*o-s*l,this._onChangeCallback(),this}slerp(e,t){let{_x:n,_y:i,_z:s,_w:r}=e,a=this.dot(e);if(a<0)n=-n,i=-i,s=-s,r=-r,a=-a;let o=1-t;if(a<0.9995){let l=Math.acos(a),c=Math.sin(l);o=Math.sin(o*l)/c,t=Math.sin(t*l)/c,this._x=this._x*o+n*t,this._y=this._y*o+i*t,this._z=this._z*o+s*t,this._w=this._w*o+r*t,this._onChangeCallback()}else this._x=this._x*o+n*t,this._y=this._y*o+i*t,this._z=this._z*o+s*t,this._w=this._w*o+r*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){if(n===void 0)n=this.z;return this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,a=e.z,o=e.w,l=2*(r*i-a*n),c=2*(a*t-s*i),h=2*(s*n-r*t);return this.x=t+o*l+r*h-a*c,this.y=n+o*c+a*l-s*h,this.z=i+o*h+s*c-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let{x:n,y:i,z:s}=e,r=t.x,a=t.y,o=t.z;return this.x=i*o-s*a,this.y=s*r-n*o,this.z=n*a-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return jl.copy(this).projectOnVector(e),this.sub(jl)}reflect(e){return this.sub(jl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var jl=new I,Xu=new Ft;class Ke{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,s,r,a,o,l){if(this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0)this.set(e,t,n,i,s,r,a,o,l)}set(e,t,n,i,s,r,a,o,l){let c=this.elements;return c[0]=e,c[1]=i,c[2]=a,c[3]=t,c[4]=s,c[5]=o,c[6]=n,c[7]=r,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],a=n[3],o=n[6],l=n[1],c=n[4],h=n[7],u=n[2],d=n[5],f=n[8],_=i[0],x=i[3],p=i[6],m=i[1],v=i[4],w=i[7],b=i[2],T=i[5],E=i[8];return s[0]=r*_+a*m+o*b,s[3]=r*x+a*v+o*T,s[6]=r*p+a*w+o*E,s[1]=l*_+c*m+h*b,s[4]=l*x+c*v+h*T,s[7]=l*p+c*w+h*E,s[2]=u*_+d*m+f*b,s[5]=u*x+d*v+f*T,s[8]=u*p+d*w+f*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],o=e[6],l=e[7],c=e[8];return t*r*c-t*a*l-n*s*c+n*a*o+i*s*l-i*r*o}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],o=e[6],l=e[7],c=e[8],h=c*r-a*l,u=a*o-c*s,d=l*s-r*o,f=t*h+n*u+i*d;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/f;return e[0]=h*_,e[1]=(i*l-c*n)*_,e[2]=(a*n-i*r)*_,e[3]=u*_,e[4]=(c*t-i*o)*_,e[5]=(i*s-a*t)*_,e[6]=d*_,e[7]=(n*o-l*t)*_,e[8]=(r*t-n*s)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,a){let o=Math.cos(s),l=Math.sin(s);return this.set(n*o,n*l,-n*(o*r+l*a)+r+e,-i*l,i*o,-i*(-l*r+o*a)+a+t,0,0,1),this}scale(e,t){return Jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ql.makeScale(e,t)),this}rotate(e){return Jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ql.makeRotation(-e)),this}translate(e,t){return Jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ql.makeTranslation(e,t)),this}makeTranslation(e,t){if(e.isVector2)this.set(1,0,e.x,0,1,e.y,0,0,1);else this.set(1,0,e,0,1,t,0,0,1);return this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}var Ql=new Ke,qu=new Ke().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),$u=new Ke().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function d0(){let e={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(s,r,a){if(this.enabled===!1||r===a||!r||!a)return s;if(this.spaces[r].transfer==="srgb")s.r=Zi(s.r),s.g=Zi(s.g),s.b=Zi(s.b);if(this.spaces[r].primaries!==this.spaces[a].primaries)s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ);if(this.spaces[a].transfer==="srgb")s.r=Tr(s.r),s.g=Tr(s.g),s.b=Tr(s.b);return s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){if(s==="")return"linear";return this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[0.64,0.33,0.3,0.6,0.15,0.06],n=[0.2126,0.7152,0.0722],i=[0.3127,0.329];return e.define({["srgb-linear"]:{primaries:t,whitePoint:i,transfer:"linear",toXYZ:qu,fromXYZ:$u,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:t,whitePoint:i,transfer:"srgb",toXYZ:qu,fromXYZ:$u,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),e}var ot=d0();function Zi(e){return e<0.04045?e*0.0773993808:Math.pow(e*0.9478672986+0.0521327014,2.4)}function Tr(e){return e<0.0031308?e*12.92:1.055*Math.pow(e,0.41666)-0.055}var dr;class Nh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src))return e.src;if(typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{if(dr===void 0)dr=Ar("canvas");dr.width=e.width,dr.height=e.height;let i=dr.getContext("2d");if(e instanceof ImageData)i.putImageData(e,0,0);else i.drawImage(e,0,0,e.width,e.height);n=dr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ar("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=Zi(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)if(t instanceof Uint8Array||t instanceof Uint8ClampedArray)t[n]=Math.floor(Zi(t[n]/255)*255);else t[n]=Zi(t[n]);return{data:t,width:e.width,height:e.height}}else return ze("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}var f0=0;class Ba{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:f0++}),this.uuid=Ri(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;if(typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement)e.set(t.videoWidth,t.videoHeight,0);else if(typeof VideoFrame<"u"&&t instanceof VideoFrame)e.set(t.displayWidth,t.displayHeight,0);else if(t!==null)e.set(t.width||0,t.height||0,t.depth||0);else e.set(0,0,0);return e}set needsUpdate(e){if(e===!0)this.version++}toJSON(e){let t=e===void 0||typeof e==="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)if(i[r].isDataTexture)s.push(ec(i[r].image));else s.push(ec(i[r]))}else s=ec(i);n.url=s}if(!t)e.images[this.uuid]=n;return n}}function ec(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap)return Nh.getDataURL(e);else if(e.data)return{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name};else return ze("Texture: Unable to serialize Texture."),{}}var p0=0,tc=new I;class tn extends Ai{constructor(e=tn.DEFAULT_IMAGE,t=tn.DEFAULT_MAPPING,n=1001,i=1001,s=1006,r=1008,a=1023,o=1009,l=tn.DEFAULT_ANISOTROPY,c=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:p0++}),this.uuid=Ri(),this.name="",this.source=new Ba(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=o,this.offset=new _e(0,0),this.repeat=new _e(1,1),this.center=new _e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=e&&e.depth&&e.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(tc).x}get height(){return this.source.getSize(tc).y}get depth(){return this.source.getSize(tc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ze(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){ze(`Texture.setValues(): property '${t}' does not exist.`);continue}if(i&&n&&(i.isVector2&&n.isVector2))i.copy(n);else if(i&&n&&(i.isVector3&&n.isVector3))i.copy(n);else if(i&&n&&(i.isMatrix3&&n.isMatrix3))i.copy(n);else this[t]=n}}toJSON(e){let t=e===void 0||typeof e==="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)n.userData=this.userData;if(!t)e.textures[this.uuid]=n;return n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1000:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(e.x)%2)===1)e.x=Math.ceil(e.x)-e.x;else e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1000:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(e.y)%2)===1)e.y=Math.ceil(e.y)-e.y;else e.y=e.y-Math.floor(e.y);break}if(this.flipY)e.y=1-e.y;return e}set needsUpdate(e){if(e===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(e){if(e===!0)this.pmremVersion++}}tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=300;tn.DEFAULT_ANISOTROPY=1;class mt{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Qe(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);if(n<0.0001)this.x=1,this.y=0,this.z=0;else this.x=e.x/n,this.y=e.y/n,this.z=e.z/n;return this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,r=0.01,a=0.1,o=e.elements,l=o[0],c=o[4],h=o[8],u=o[1],d=o[5],f=o[9],_=o[2],x=o[6],p=o[10];if(Math.abs(c-u)<0.01&&Math.abs(h-_)<0.01&&Math.abs(f-x)<0.01){if(Math.abs(c+u)<0.1&&Math.abs(h+_)<0.1&&Math.abs(f+x)<0.1&&Math.abs(l+d+p-3)<0.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,w=(d+1)/2,b=(p+1)/2,T=(c+u)/4,E=(h+_)/4,g=(f+x)/4;if(v>w&&v>b)if(v<0.01)n=0,i=0.707106781,s=0.707106781;else n=Math.sqrt(v),i=T/n,s=E/n;else if(w>b)if(w<0.01)n=0.707106781,i=0,s=0.707106781;else i=Math.sqrt(w),n=T/i,s=g/i;else if(b<0.01)n=0.707106781,i=0.707106781,s=0;else s=Math.sqrt(b),n=E/s,i=g/s;return this.set(n,i,s,t),this}let m=Math.sqrt((x-f)*(x-f)+(h-_)*(h-_)+(u-c)*(u-c));if(Math.abs(m)<0.001)m=1;return this.x=(x-f)/m,this.y=(h-_)/m,this.z=(u-c)/m,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Uh extends Ai{constructor(e=1,t=1,n={}){super();n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t),this.textures=[];let i=n.count;for(let s=0;s<i;s++)this.textures[s]=new tn({width:e,height:t,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(e.mapping!==void 0)t.mapping=e.mapping;if(e.wrapS!==void 0)t.wrapS=e.wrapS;if(e.wrapT!==void 0)t.wrapT=e.wrapT;if(e.wrapR!==void 0)t.wrapR=e.wrapR;if(e.magFilter!==void 0)t.magFilter=e.magFilter;if(e.minFilter!==void 0)t.minFilter=e.minFilter;if(e.format!==void 0)t.format=e.format;if(e.type!==void 0)t.type=e.type;if(e.anisotropy!==void 0)t.anisotropy=e.anisotropy;if(e.colorSpace!==void 0)t.colorSpace=e.colorSpace;if(e.flipY!==void 0)t.flipY=e.flipY;if(e.generateMipmaps!==void 0)t.generateMipmaps=e.generateMipmaps;if(e.mipmapsAutoUpdate!==void 0)t.mipmapsAutoUpdate=e.mipmapsAutoUpdate;if(e.internalFormat!==void 0)t.internalFormat=e.internalFormat;for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(e!==null&&e.renderTarget===null)e.renderTarget=this;this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++){let a=this.textures[s],o=a.images?a.images[0]:a.image;if(o.width=e,o.height=t,o.depth=n,a.isData3DTexture!==!0)a.isArrayTexture=o.depth>1}let i=this._depthTexture;if(this.textures.length===0&&i!==null&&i.renderTarget===this)i.image.width=e,i.image.height=t,i.image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Ba(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ei extends Uh{constructor(e=1,t=1,n={}){super(e,t,n);this.isWebGLRenderTarget=!0}}class cl extends tn{constructor(e=null,t=1,n=1,i=1){super(null);this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Fh extends tn{constructor(e=null,t=1,n=1,i=1){super(null);this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class Ae{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,s,r,a,o,l,c,h,u,d,f,_,x){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0)this.set(e,t,n,i,s,r,a,o,l,c,h,u,d,f,_,x)}set(e,t,n,i,s,r,a,o,l,c,h,u,d,f,_,x){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=s,p[5]=r,p[9]=a,p[13]=o,p[2]=l,p[6]=c,p[10]=h,p[14]=u,p[3]=d,p[7]=f,p[11]=_,p[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ae().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){if(this.determinantAffine()===0)return e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this;return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/fr.setFromMatrixColumn(e,0).length(),s=1/fr.setFromMatrixColumn(e,1).length(),r=1/fr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),a=Math.sin(n),o=Math.cos(i),l=Math.sin(i),c=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){let u=r*c,d=r*h,f=a*c,_=a*h;t[0]=o*c,t[4]=-o*h,t[8]=l,t[1]=d+f*l,t[5]=u-_*l,t[9]=-a*o,t[2]=_-u*l,t[6]=f+d*l,t[10]=r*o}else if(e.order==="YXZ"){let u=o*c,d=o*h,f=l*c,_=l*h;t[0]=u+_*a,t[4]=f*a-d,t[8]=r*l,t[1]=r*h,t[5]=r*c,t[9]=-a,t[2]=d*a-f,t[6]=_+u*a,t[10]=r*o}else if(e.order==="ZXY"){let u=o*c,d=o*h,f=l*c,_=l*h;t[0]=u-_*a,t[4]=-r*h,t[8]=f+d*a,t[1]=d+f*a,t[5]=r*c,t[9]=_-u*a,t[2]=-r*l,t[6]=a,t[10]=r*o}else if(e.order==="ZYX"){let u=r*c,d=r*h,f=a*c,_=a*h;t[0]=o*c,t[4]=f*l-d,t[8]=u*l+_,t[1]=o*h,t[5]=_*l+u,t[9]=d*l-f,t[2]=-l,t[6]=a*o,t[10]=r*o}else if(e.order==="YZX"){let u=r*o,d=r*l,f=a*o,_=a*l;t[0]=o*c,t[4]=_-u*h,t[8]=f*h+d,t[1]=h,t[5]=r*c,t[9]=-a*c,t[2]=-l*c,t[6]=d*h+f,t[10]=u-_*h}else if(e.order==="XZY"){let u=r*o,d=r*l,f=a*o,_=a*l;t[0]=o*c,t[4]=-h,t[8]=l*c,t[1]=u*h+_,t[5]=r*c,t[9]=d*h-f,t[2]=f*h-d,t[6]=a*c,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(m0,e,g0)}lookAt(e,t,n){let i=this.elements;if(On.subVectors(e,t),On.lengthSq()===0)On.z=1;if(On.normalize(),cs.crossVectors(n,On),cs.lengthSq()===0){if(Math.abs(n.z)===1)On.x+=0.0001;else On.z+=0.0001;On.normalize(),cs.crossVectors(n,On)}return cs.normalize(),xo.crossVectors(On,cs),i[0]=cs.x,i[4]=xo.x,i[8]=On.x,i[1]=cs.y,i[5]=xo.y,i[9]=On.y,i[2]=cs.z,i[6]=xo.z,i[10]=On.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],a=n[4],o=n[8],l=n[12],c=n[1],h=n[5],u=n[9],d=n[13],f=n[2],_=n[6],x=n[10],p=n[14],m=n[3],v=n[7],w=n[11],b=n[15],T=i[0],E=i[4],g=i[8],y=i[12],P=i[1],D=i[5],C=i[9],O=i[13],U=i[2],N=i[6],W=i[10],Q=i[14],z=i[3],ie=i[7],Y=i[11],ne=i[15];return s[0]=r*T+a*P+o*U+l*z,s[4]=r*E+a*D+o*N+l*ie,s[8]=r*g+a*C+o*W+l*Y,s[12]=r*y+a*O+o*Q+l*ne,s[1]=c*T+h*P+u*U+d*z,s[5]=c*E+h*D+u*N+d*ie,s[9]=c*g+h*C+u*W+d*Y,s[13]=c*y+h*O+u*Q+d*ne,s[2]=f*T+_*P+x*U+p*z,s[6]=f*E+_*D+x*N+p*ie,s[10]=f*g+_*C+x*W+p*Y,s[14]=f*y+_*O+x*Q+p*ne,s[3]=m*T+v*P+w*U+b*z,s[7]=m*E+v*D+w*N+b*ie,s[11]=m*g+v*C+w*W+b*Y,s[15]=m*y+v*O+w*Q+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],a=e[5],o=e[9],l=e[13],c=e[2],h=e[6],u=e[10],d=e[14],f=e[3],_=e[7],x=e[11],p=e[15],m=o*d-l*u,v=a*d-l*h,w=a*u-o*h,b=r*d-l*c,T=r*u-o*c,E=r*h-a*c;return t*(_*m-x*v+p*w)-n*(f*m-x*b+p*T)+i*(f*v-_*b+p*E)-s*(f*w-_*T+x*E)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[1],r=e[5],a=e[9],o=e[2],l=e[6],c=e[10];return t*(r*c-a*l)-n*(s*c-a*o)+i*(s*l-r*o)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;if(e.isVector3)i[12]=e.x,i[13]=e.y,i[14]=e.z;else i[12]=e,i[13]=t,i[14]=n;return this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],a=e[5],o=e[6],l=e[7],c=e[8],h=e[9],u=e[10],d=e[11],f=e[12],_=e[13],x=e[14],p=e[15],m=t*a-n*r,v=t*o-i*r,w=t*l-s*r,b=n*o-i*a,T=n*l-s*a,E=i*l-s*o,g=c*_-h*f,y=c*x-u*f,P=c*p-d*f,D=h*x-u*_,C=h*p-d*_,O=u*p-d*x,U=m*O-v*C+w*D+b*P-T*y+E*g;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/U;return e[0]=(a*O-o*C+l*D)*N,e[1]=(i*C-n*O-s*D)*N,e[2]=(_*E-x*T+p*b)*N,e[3]=(u*T-h*E-d*b)*N,e[4]=(o*P-r*O-l*y)*N,e[5]=(t*O-i*P+s*y)*N,e[6]=(x*w-f*E-p*v)*N,e[7]=(c*E-u*w+d*v)*N,e[8]=(r*C-a*P+l*g)*N,e[9]=(n*P-t*C-s*g)*N,e[10]=(f*T-_*w+p*m)*N,e[11]=(h*w-c*T-d*m)*N,e[12]=(a*y-r*D-o*g)*N,e[13]=(t*D-n*y+i*g)*N,e[14]=(_*v-f*b-x*m)*N,e[15]=(c*b-h*v+u*m)*N,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){if(e.isVector3)this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1);else this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1);return this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,a=e.y,o=e.z,l=s*r,c=s*a;return this.set(l*r+n,l*a-i*o,l*o+i*a,0,l*a+i*o,c*a+n,c*o-i*r,0,l*o-i*a,c*o+i*r,s*o*o+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,a=t._z,o=t._w,l=s+s,c=r+r,h=a+a,u=s*l,d=s*c,f=s*h,_=r*c,x=r*h,p=a*h,m=o*l,v=o*c,w=o*h,b=n.x,T=n.y,E=n.z;return i[0]=(1-(_+p))*b,i[1]=(d+w)*b,i[2]=(f-v)*b,i[3]=0,i[4]=(d-w)*T,i[5]=(1-(u+p))*T,i[6]=(x+m)*T,i[7]=0,i[8]=(f+v)*E,i[9]=(x-m)*E,i[10]=(1-(u+_))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let r=fr.set(i[0],i[1],i[2]).length(),a=fr.set(i[4],i[5],i[6]).length(),o=fr.set(i[8],i[9],i[10]).length();if(s<0)r=-r;oi.copy(this);let l=1/r,c=1/a,h=1/o;return oi.elements[0]*=l,oi.elements[1]*=l,oi.elements[2]*=l,oi.elements[4]*=c,oi.elements[5]*=c,oi.elements[6]*=c,oi.elements[8]*=h,oi.elements[9]*=h,oi.elements[10]*=h,t.setFromRotationMatrix(oi),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,r,a=2000,o=!1){let l=this.elements,c=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i),f,_;if(o)f=s/(r-s),_=r*s/(r-s);else if(a===2000)f=-(r+s)/(r-s),_=-2*r*s/(r-s);else if(a===2001)f=-r/(r-s),_=-r*s/(r-s);else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,r,a=2000,o=!1){let l=this.elements,c=2/(t-e),h=2/(n-i),u=-(t+e)/(t-e),d=-(n+i)/(n-i),f,_;if(o)f=1/(r-s),_=r/(r-s);else if(a===2000)f=-2/(r-s),_=-(r+s)/(r-s);else if(a===2001)f=-1/(r-s),_=-s/(r-s);else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=f,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}var fr=new I,oi=new Ae,m0=new I(0,0,0),g0=new I(1,1,1),cs=new I,xo=new I,On=new I,Yu=new Ae,Zu=new Ft;class jn{constructor(e=0,t=0,n=0,i=jn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],a=i[8],o=i[1],l=i[5],c=i[9],h=i[2],u=i[6],d=i[10];switch(t){case"XYZ":if(this._y=Math.asin(Qe(a,-1,1)),Math.abs(a)<0.9999999)this._x=Math.atan2(-c,d),this._z=Math.atan2(-r,s);else this._x=Math.atan2(u,l),this._z=0;break;case"YXZ":if(this._x=Math.asin(-Qe(c,-1,1)),Math.abs(c)<0.9999999)this._y=Math.atan2(a,d),this._z=Math.atan2(o,l);else this._y=Math.atan2(-h,s),this._z=0;break;case"ZXY":if(this._x=Math.asin(Qe(u,-1,1)),Math.abs(u)<0.9999999)this._y=Math.atan2(-h,d),this._z=Math.atan2(-r,l);else this._y=0,this._z=Math.atan2(o,s);break;case"ZYX":if(this._y=Math.asin(-Qe(h,-1,1)),Math.abs(h)<0.9999999)this._x=Math.atan2(u,d),this._z=Math.atan2(o,s);else this._x=0,this._z=Math.atan2(-r,l);break;case"YZX":if(this._z=Math.asin(Qe(o,-1,1)),Math.abs(o)<0.9999999)this._x=Math.atan2(-c,l),this._y=Math.atan2(-h,s);else this._x=0,this._y=Math.atan2(a,d);break;case"XZY":if(this._z=Math.asin(-Qe(r,-1,1)),Math.abs(r)<0.9999999)this._x=Math.atan2(u,l),this._y=Math.atan2(a,s);else this._x=Math.atan2(-c,d),this._y=0;break;default:ze("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}if(this._order=t,n===!0)this._onChangeCallback();return this}setFromQuaternion(e,t,n){return Yu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zu.setFromEuler(this),this.setFromQuaternion(Zu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){if(this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0)this._order=e[3];return this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}jn.DEFAULT_ORDER="XYZ";class za{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}var _0=0,Ku=new I,pr=new Ft,Hi=new Ae,yo=new I,da=new I,x0=new I,y0=new Ft,Ju=new I(1,0,0),ju=new I(0,1,0),Qu=new I(0,0,1),ed={type:"added"},v0={type:"removed"},mr={type:"childadded",child:null},nc={type:"childremoved",child:null},ic=!0,sc=!0;class zt extends Ai{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=Ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=zt.DEFAULT_UP.clone();let e=new I,t=new jn,n=new Ft,i=new I(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ae},normalMatrix:{value:new Ke}}),this.matrix=new Ae,this.matrixWorld=new Ae,this.matrixAutoUpdate=ic,this.matrixWorldAutoUpdate=sc,this.matrixWorldNeedsUpdate=!1,this.layers=new za,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.multiply(pr),this}rotateOnWorldAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.premultiply(pr),this}rotateX(e){return this.rotateOnAxis(Ju,e)}rotateY(e){return this.rotateOnAxis(ju,e)}rotateZ(e){return this.rotateOnAxis(Qu,e)}translateOnAxis(e,t){return Ku.copy(e).applyQuaternion(this.quaternion),this.position.add(Ku.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ju,e)}translateY(e){return this.translateOnAxis(ju,e)}translateZ(e){return this.translateOnAxis(Qu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hi.copy(this.matrixWorld).invert())}lookAt(e,t,n){if(e.isVector3)yo.copy(e);else yo.set(e,t,n);let i=this.parent;if(this.updateWorldMatrix(!0,!1),da.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)Hi.lookAt(da,yo,this.up);else Hi.lookAt(yo,da,this.up);if(this.quaternion.setFromRotationMatrix(Hi),i)Hi.extractRotation(i.matrixWorld),pr.setFromRotationMatrix(Hi),this.quaternion.premultiply(pr.invert())}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}if(e===this)return $e("Object3D.add: object can't be added as a child of itself.",e),this;if(e&&e.isObject3D)e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ed),mr.child=e,this.dispatchEvent(mr),mr.child=null;else $e("Object3D.add: object not an instance of THREE.Object3D.",e);return this}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);if(t!==-1)e.parent=null,this.children.splice(t,1),e.dispatchEvent(v0),nc.child=e,this.dispatchEvent(nc),nc.child=null;return this}removeFromParent(){let e=this.parent;if(e!==null)e.remove(this);return this}clear(){return this.remove(...this.children)}attach(e){if(this.updateWorldMatrix(!0,!1),Hi.copy(this.matrixWorld).invert(),e.parent!==null)e.parent.updateWorldMatrix(!0,!1),Hi.multiply(e.parent.matrixWorld);return e.applyMatrix4(Hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ed),mr.child=e,this.dispatchEvent(mr),mr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}return}getObjectsByProperty(e,t,n=[]){if(this[e]===t)n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(da,e,x0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(da,y0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;if(t!==null)e(t),t.traverseAncestors(e)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let{x:t,y:n,z:i}=e,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*i,s[13]+=n-s[1]*t-s[5]*n-s[9]*i,s[14]+=i-s[2]*t-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||e){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,e=!0}let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null){if(i.updateWorldMatrix(!0,!1)===!0)n=!0}if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||n){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,n=!0}if(t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==="string",n={};if(t)e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let i={};if(i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0)i.userData=this.userData;if(i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null)i.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)i.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isMesh)i.count=this.count;if(this.isInstancedMesh){if(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)i.instanceColor=this.instanceColor.toJSON();if(this.morphTexture!==null)i.morphTexture=this.morphTexture.toJSON(e)}if(this.isBatchedMesh){if(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map((a)=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map((a)=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null)i.colorsTexture=this._colorsTexture.toJSON(e);if(this.boundingSphere!==null)i.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)i.boundingBox=this.boundingBox.toJSON()}function s(a,o){if(a[o.uuid]===void 0)a[o.uuid]=o.toJSON(e);return o.uuid}if(this.isScene){if(this.background){if(this.background.isColor)i.background=this.background.toJSON();else if(this.background.isTexture)i.background=this.background.toJSON(e).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)i.environment=this.environment.toJSON(e).uuid}else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let o=a.shapes;if(Array.isArray(o))for(let l=0,c=o.length;l<c;l++){let h=o[l];s(e.shapes,h)}else s(e.shapes,o)}}if(this.isSkinnedMesh){if(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let o=0,l=this.material.length;o<l;o++)a.push(s(e.materials,this.material[o]));i.material=a}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let o=this.animations[a];i.animations.push(s(e.animations,o))}}if(t){let a=r(e.geometries),o=r(e.materials),l=r(e.textures),c=r(e.images),h=r(e.shapes),u=r(e.skeletons),d=r(e.animations),f=r(e.nodes);if(a.length>0)n.geometries=a;if(o.length>0)n.materials=o;if(l.length>0)n.textures=l;if(c.length>0)n.images=c;if(h.length>0)n.shapes=h;if(u.length>0)n.skeletons=u;if(d.length>0)n.animations=d;if(f.length>0)n.nodes=f}return n.object=i,n;function r(a){let o=[];for(let l in a){let c=a[l];delete c.metadata,o.push(c)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ic}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),ic=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),sc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),sc=e}}zt.DEFAULT_UP=new I(0,1,0);class Vt extends zt{constructor(){super();this.isGroup=!0,this.type="Group"}}var M0={type:"move"};class ka{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new Vt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new Vt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new Vt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(e){if(this._targetRay!==null)this._targetRay.dispatchEvent(e);if(this._grip!==null)this._grip.dispatchEvent(e);if(this._hand!==null)this._hand.dispatchEvent(e);return this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){if(this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(e,t,n){let i=null,s=null,r=null,a=this._targetRay,o=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){r=!0;for(let _ of e.hand.values()){let x=t.getJointPose(_,n),p=this._getHandJoint(l,_);if(x!==null)p.matrix.fromArray(x.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=x.radius;p.visible=x!==null}let c=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=c.position.distanceTo(h.position),d=0.02,f=0.005;if(l.inputState.pinching&&u>d+f)l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this});else if(!l.inputState.pinching&&u<=d-f)l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this})}else if(o!==null&&e.gripSpace){if(s=t.getPose(e.gripSpace,n),s!==null){if(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity)o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity);else o.hasLinearVelocity=!1;if(s.angularVelocity)o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity);else o.hasAngularVelocity=!1;if(o.eventsEnabled)o.dispatchEvent({type:"gripUpdated",data:e,target:this})}}if(a!==null){if(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null)i=s;if(i!==null){if(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity)a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity);else a.hasLinearVelocity=!1;if(i.angularVelocity)a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity);else a.hasAngularVelocity=!1;this.dispatchEvent(M0)}}}if(a!==null)a.visible=i!==null;if(o!==null)o.visible=s!==null;if(l!==null)l.visible=r!==null;return this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Vt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}var Pf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},Fs={h:0,s:0,l:0};function rc(e,t,n){if(n<0)n+=1;if(n>1)n-=1;if(n<0.16666666666666666)return e+(t-e)*6*n;if(n<0.5)return t;if(n<0.6666666666666666)return e+(t-e)*6*(0.6666666666666666-n);return e}class Re{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;if(i&&i.isColor)this.copy(i);else if(typeof i==="number")this.setHex(i);else if(typeof i==="string")this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t="srgb"){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=ot.workingColorSpace){return this.r=e,this.g=t,this.b=n,ot.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=ot.workingColorSpace){if(e=Ph(e,1),t=Qe(t,0,1),n=Qe(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=0.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=rc(r,s,e+0.3333333333333333),this.g=rc(r,s,e),this.b=rc(r,s,e-0.3333333333333333)}return ot.colorSpaceToWorking(this,i),this}setStyle(e,t="srgb"){function n(s){if(s===void 0)return;if(parseFloat(s)<1)ze("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:ze("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);else if(r===6)return this.setHex(parseInt(s,16),t);else ze("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t="srgb"){let n=Pf[e.toLowerCase()];if(n!==void 0)this.setHex(n,t);else ze("Color: Unknown color "+e);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Zi(e.r),this.g=Zi(e.g),this.b=Zi(e.b),this}copyLinearToSRGB(e){return this.r=Tr(e.r),this.g=Tr(e.g),this.b=Tr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e="srgb"){return ot.workingToColorSpace(wn.copy(this),e),Math.round(Qe(wn.r*255,0,255))*65536+Math.round(Qe(wn.g*255,0,255))*256+Math.round(Qe(wn.b*255,0,255))}getHexString(e="srgb"){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.workingToColorSpace(wn.copy(this),t);let{r:n,g:i,b:s}=wn,r=Math.max(n,i,s),a=Math.min(n,i,s),o,l,c=(a+r)/2;if(a===r)o=0,l=0;else{let h=r-a;switch(l=c<=0.5?h/(r+a):h/(2-r-a),r){case n:o=(i-s)/h+(i<s?6:0);break;case i:o=(s-n)/h+2;break;case s:o=(n-i)/h+4;break}o/=6}return e.h=o,e.s=l,e.l=c,e}getRGB(e,t=ot.workingColorSpace){return ot.workingToColorSpace(wn.copy(this),t),e.r=wn.r,e.g=wn.g,e.b=wn.b,e}getStyle(e="srgb"){ot.workingToColorSpace(wn.copy(this),e);let{r:t,g:n,b:i}=wn;if(e!=="srgb")return`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`;return`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(li),this.setHSL(li.h+e,li.s+t,li.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){if(this.getHSL(li),e.getHSL(Fs),li.s===0)li.h=Fs.h;if(Fs.s===0)Fs.h=li.h;let n=ba(li.h,Fs.h,t),i=ba(li.s,Fs.s,t),s=ba(li.l,Fs.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var wn=new Re;Re.NAMES=Pf;class Ur extends zt{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new jn,this.environmentIntensity=1,this.environmentRotation=new jn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);if(this.fog!==null)t.object.fog=this.fog.toJSON();return t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}var ci=new I,Gi=new I,ac=new I,Vi=new I,gr=new I,_r=new I,td=new I,oc=new I,lc=new I,cc=new I,hc=new mt,uc=new mt,dc=new mt;class $i{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),ci.subVectors(e,t),i.cross(ci);let s=i.lengthSq();if(s>0)return i.multiplyScalar(1/Math.sqrt(s));return i.set(0,0,0)}static getBarycoord(e,t,n,i,s){ci.subVectors(i,t),Gi.subVectors(n,t),ac.subVectors(e,t);let r=ci.dot(ci),a=ci.dot(Gi),o=ci.dot(ac),l=Gi.dot(Gi),c=Gi.dot(ac),h=r*l-a*a;if(h===0)return s.set(0,0,0),null;let u=1/h,d=(l*o-a*c)*u,f=(r*c-a*o)*u;return s.set(1-d-f,f,d)}static containsPoint(e,t,n,i){if(this.getBarycoord(e,t,n,i,Vi)===null)return!1;return Vi.x>=0&&Vi.y>=0&&Vi.x+Vi.y<=1}static getInterpolation(e,t,n,i,s,r,a,o){if(this.getBarycoord(e,t,n,i,Vi)===null){if(o.x=0,o.y=0,"z"in o)o.z=0;if("w"in o)o.w=0;return null}return o.setScalar(0),o.addScaledVector(s,Vi.x),o.addScaledVector(r,Vi.y),o.addScaledVector(a,Vi.z),o}static getInterpolatedAttribute(e,t,n,i,s,r){return hc.setScalar(0),uc.setScalar(0),dc.setScalar(0),hc.fromBufferAttribute(e,t),uc.fromBufferAttribute(e,n),dc.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(hc,s.x),r.addScaledVector(uc,s.y),r.addScaledVector(dc,s.z),r}static isFrontFacing(e,t,n,i){return ci.subVectors(n,t),Gi.subVectors(e,t),ci.cross(Gi).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ci.subVectors(this.c,this.b),Gi.subVectors(this.a,this.b),ci.cross(Gi).length()*0.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(e){return $i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return $i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return $i.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return $i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return $i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,a;gr.subVectors(i,n),_r.subVectors(s,n),oc.subVectors(e,n);let o=gr.dot(oc),l=_r.dot(oc);if(o<=0&&l<=0)return t.copy(n);lc.subVectors(e,i);let c=gr.dot(lc),h=_r.dot(lc);if(c>=0&&h<=c)return t.copy(i);let u=o*h-c*l;if(u<=0&&o>=0&&c<=0&&o-c>0)return r=o/(o-c),t.copy(n).addScaledVector(gr,r);cc.subVectors(e,s);let d=gr.dot(cc),f=_r.dot(cc);if(f>=0&&d<=f)return t.copy(s);let _=d*l-o*f;if(_<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(n).addScaledVector(_r,a);let x=c*f-d*h;if(x<=0&&h-c>=0&&d-f>=0)return td.subVectors(s,i),a=(h-c)/(h-c+(d-f)),t.copy(i).addScaledVector(td,a);let p=1/(x+_+u);return r=_*p,a=u*p,t.copy(n).addScaledVector(gr,r).addScaledVector(_r,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class ti{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(hi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(hi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=hi.copy(t).multiplyScalar(0.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let r=0,a=s.count;r<a;r++){if(e.isMesh===!0)e.getVertexPosition(r,hi);else hi.fromBufferAttribute(s,r);hi.applyMatrix4(e.matrixWorld),this.expandByPoint(hi)}else{if(e.boundingBox!==void 0){if(e.boundingBox===null)e.computeBoundingBox();vo.copy(e.boundingBox)}else{if(n.boundingBox===null)n.computeBoundingBox();vo.copy(n.boundingBox)}vo.applyMatrix4(e.matrixWorld),this.union(vo)}}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){if(e.isEmpty())return!1;return this.clampPoint(e.center,hi),hi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;if(e.normal.x>0)t=e.normal.x*this.min.x,n=e.normal.x*this.max.x;else t=e.normal.x*this.max.x,n=e.normal.x*this.min.x;if(e.normal.y>0)t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y;else t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y;if(e.normal.z>0)t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z;else t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z;return t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;if(this.getCenter(fa),Mo.subVectors(this.max,fa),xr.subVectors(e.a,fa),yr.subVectors(e.b,fa),vr.subVectors(e.c,fa),!fc(S0,xr,yr,vr,Mo))return!1;hs.subVectors(yr,xr),us.subVectors(vr,yr),Os.subVectors(xr,vr);let t=[0,-hs.z,hs.y,0,-us.z,us.y,0,-Os.z,Os.y,hs.z,0,-hs.x,us.z,0,-us.x,Os.z,0,-Os.x,-hs.y,hs.x,0,-us.y,us.x,0,-Os.y,Os.x,0];if(!fc(t,xr,yr,vr,Mo))return!1;return So.crossVectors(hs,us),t=[So.x,So.y,So.z],fc(t,xr,yr,vr,Mo)}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,hi).distanceTo(e)}getBoundingSphere(e){if(this.isEmpty())e.makeEmpty();else this.getCenter(e.center),e.radius=this.getSize(hi).length()*0.5;return e}intersect(e){if(this.min.max(e.min),this.max.min(e.max),this.isEmpty())this.makeEmpty();return this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){if(this.isEmpty())return this;return Wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Wi),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}var Wi=[new I,new I,new I,new I,new I,new I,new I,new I],hi=new I,vo=new ti,xr=new I,yr=new I,vr=new I,hs=new I,us=new I,Os=new I,fa=new I,Mo=new I,So=new I,Bs=new I,S0=[1,0,0,0,1,0,0,0,1];function fc(e,t,n,i,s){for(let r=0,a=e.length-3;r<=a;r+=3){Bs.fromArray(e,r);let o=s.x*Math.abs(Bs.x)+s.y*Math.abs(Bs.y)+s.z*Math.abs(Bs.z),l=t.dot(Bs),c=n.dot(Bs),h=i.dot(Bs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var rn=new I,bo=new _e,b0=0;class _t extends Ai{constructor(e,t,n=!1){super();if(Array.isArray(e))throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:b0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=e!==void 0?ll(e):void 0}onUploadCallback(){}set needsUpdate(e){if(e===!0)this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)bo.fromBufferAttribute(this,t),bo.applyMatrix3(e),this.setXY(t,bo.x,bo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix3(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyMatrix4(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.applyNormalMatrix(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rn.fromBufferAttribute(this,t),rn.transformDirection(e),this.setXYZ(t,rn.x,rn.y,rn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];if(this.normalized)n=this._denormalize(n);return n}setComponent(e,t,n){if(this.normalized)n=this._normalize(n);return this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];if(this.normalized)t=this._denormalize(t);return t}setX(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];if(this.normalized)t=this._denormalize(t);return t}setY(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];if(this.normalized)t=this._denormalize(t);return t}setZ(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];if(this.normalized)t=this._denormalize(t);return t}setW(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n);return this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i);return this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s);return this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Dh(e,this.array)}}class Ha extends _t{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Ga extends _t{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class lt extends _t{constructor(e,t,n){super(new Float32Array(e),t,n)}}var w0=new ti,pa=new I,pc=new I;class kn{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;if(t!==void 0)n.copy(t);else w0.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);if(t.copy(e),n>this.radius*this.radius)t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center);return t}getBoundingBox(e){if(this.isEmpty())return e.makeEmpty(),e;return e.set(this.center,this.center),e.expandByScalar(this.radius),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;pa.subVectors(e,this.center);let t=pa.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*0.5;this.center.addScaledVector(pa,i/n),this.radius+=i}return this}union(e){if(e.isEmpty())return this;if(this.isEmpty())return this.copy(e),this;if(this.center.equals(e.center)===!0)this.radius=Math.max(this.radius,e.radius);else pc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(pa.copy(e.center).add(pc)),this.expandByPoint(pa.copy(e.center).sub(pc));return this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}var E0=0,Zn=new Ae,mc=new zt,Mr=new I,Bn=new ti,ma=new ti,Mi=new I,wo=new I,Eo=new I;class Ot extends Ai{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=Ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){if(Array.isArray(e))this.index=new((Ym(e))?Ga:Ha)(e,1);else this.index=e;return this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;if(t!==void 0)t.applyMatrix4(e),t.needsUpdate=!0;let n=this.attributes.normal;if(n!==void 0){let s=new Ke().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;if(i!==void 0)i.transformDirection(e),i.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(e){return Zn.makeRotationFromQuaternion(e),this.applyMatrix4(Zn),this}rotateX(e){return Zn.makeRotationX(e),this.applyMatrix4(Zn),this}rotateY(e){return Zn.makeRotationY(e),this.applyMatrix4(Zn),this}rotateZ(e){return Zn.makeRotationZ(e),this.applyMatrix4(Zn),this}translate(e,t,n){return Zn.makeTranslation(e,t,n),this.applyMatrix4(Zn),this}scale(e,t,n){return Zn.makeScale(e,t,n),this.applyMatrix4(Zn),this}lookAt(e){return mc.lookAt(e),mc.updateMatrix(),this.applyMatrix4(mc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mr).negate(),this.translate(Mr.x,Mr.y,Mr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new lt(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}if(e.length>t.count)ze("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");t.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new ti;let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){$e("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];if(Bn.setFromBufferAttribute(s),this.morphTargetsRelative)wo.addVectors(this.boundingBox.min,Bn.min),Eo.addVectors(this.boundingBox.max,Bn.max),this.boundingBox.expandByPoint(wo),this.boundingBox.expandByPoint(Eo);else this.boundingBox.expandByPoint(Bn.min),this.boundingBox.expandByPoint(Bn.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))$e('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new kn;let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){$e("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let n=this.boundingSphere.center;if(Bn.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let a=t[s];if(ma.setFromBufferAttribute(a),this.morphTargetsRelative)wo.addVectors(Bn.min,ma.min),Eo.addVectors(Bn.max,ma.max),Bn.expandByPoint(wo),Bn.expandByPoint(Eo);else Bn.expandByPoint(ma.min),Bn.expandByPoint(ma.max)}Bn.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)Mi.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(Mi));if(t)for(let s=0,r=t.length;s<r;s++){let a=t[s],o=this.morphTargetsRelative;for(let l=0,c=a.count;l<c;l++){if(Mi.fromBufferAttribute(a,l),o)Mr.fromBufferAttribute(e,l),Mi.add(Mr);i=Math.max(i,n.distanceToSquared(Mi))}}if(this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius))$e('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){$e("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:n,normal:i,uv:s}=t,r=this.getAttribute("tangent");if(r===void 0||r.count!==n.count)r=new _t(new Float32Array(4*n.count),4),this.setAttribute("tangent",r);let a=[],o=[],l=new Uint8Array(n.count);for(let y=0;y<n.count;y++)a[y]=new I,o[y]=new I;let c=new I,h=new I,u=new I,d=new _e,f=new _e,_=new _e,x=new I,p=new I;function m(y,P,D){l[y]=l[P]=l[D]=1,c.fromBufferAttribute(n,y),h.fromBufferAttribute(n,P),u.fromBufferAttribute(n,D),d.fromBufferAttribute(s,y),f.fromBufferAttribute(s,P),_.fromBufferAttribute(s,D),h.sub(c),u.sub(c),f.sub(d),_.sub(d);let C=1/(f.x*_.y-_.x*f.y);if(!isFinite(C))return;x.copy(h).multiplyScalar(_.y).addScaledVector(u,-f.y).multiplyScalar(C),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-_.x).multiplyScalar(C),a[y].add(x),a[P].add(x),a[D].add(x),o[y].add(p),o[P].add(p),o[D].add(p)}let v=this.groups;if(v.length===0)v=[{start:0,count:e.count}];for(let y=0,P=v.length;y<P;++y){let D=v[y],C=D.start,O=D.count;for(let U=C,N=Math.min(e.count,C+O);U<N;U+=3)m(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let w=new I,b=new I,T=new I,E=new I;function g(y){T.fromBufferAttribute(i,y),E.copy(T);let P=a[y];if(w.copy(P),w.sub(T.multiplyScalar(T.dot(P))).normalize(),w.lengthSq()===0){if(Math.abs(E.x)<0.9)w.set(1,0,0);else w.set(0,1,0);w.crossVectors(E,w).normalize()}b.crossVectors(E,P);let C=b.dot(o[y])<0?-1:1;r.setXYZW(y,w.x,w.y,w.z,C)}for(let y=0,P=n.count;y<P;++y)if(l[y])g(y);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new _t(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new I,s=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I;if(e)for(let u=0,d=e.count;u<d;u+=3){let f=e.getX(u+0),_=e.getX(u+1),x=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,x),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),a.fromBufferAttribute(n,f),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,x),a.add(c),o.add(c),l.add(c),n.setXYZ(f,a.x,a.y,a.z),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let u=0,d=t.count;u<d;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),n.setXYZ(u+0,c.x,c.y,c.z),n.setXYZ(u+1,c.x,c.y,c.z),n.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Mi.fromBufferAttribute(e,t),Mi.normalize(),e.setXYZ(t,Mi.x,Mi.y,Mi.z)}toNonIndexed(){function e(a,o){let{array:l,itemSize:c,normalized:h}=a,u=new l.constructor(o.length*c),d=0,f=0;for(let _=0,x=o.length;_<x;_++){if(a.isInterleavedBufferAttribute)d=o[_]*a.data.stride+a.offset;else d=o[_]*c;for(let p=0;p<c;p++)u[f++]=l[d++]}return new _t(u,c,h)}if(this.index===null)return ze("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new Ot,n=this.index.array,i=this.attributes;for(let a in i){let o=i[a],l=e(o,n);t.setAttribute(a,l)}let s=this.morphAttributes;for(let a in s){let o=[],l=s[a];for(let c=0,h=l.length;c<h;c++){let u=l[c],d=e(u,n);o.push(d)}t.morphAttributes[a]=o}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let a=0,o=r.length;a<o;a++){let l=r[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0)e.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let o=this.parameters;for(let l in o)if(o[l]!==void 0)e[l]=o[l];return e}e.data={attributes:{}};let t=this.index;if(t!==null)e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)};let n=this.attributes;for(let o in n){let l=n[o];e.data.attributes[o]=l.toJSON(e.data)}let i={},s=!1;for(let o in this.morphAttributes){let l=this.morphAttributes[o],c=[];for(let h=0,u=l.length;h<u;h++){let d=l[h];c.push(d.toJSON(e.data))}if(c.length>0)i[o]=c,s=!0}if(s)e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;if(r.length>0)e.data.groups=JSON.parse(JSON.stringify(r));let a=this.boundingSphere;if(a!==null)e.data.boundingSphere=a.toJSON();return e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;if(n!==null)this.setIndex(n.clone());let i=e.attributes;for(let l in i){let c=i[l];this.setAttribute(l,c.clone(t))}let s=e.morphAttributes;for(let l in s){let c=[],h=s[l];for(let u=0,d=h.length;u<d;u++)c.push(h[u].clone(t));this.morphAttributes[l]=c}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,c=r.length;l<c;l++){let h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;if(a!==null)this.boundingBox=a.clone();let o=e.boundingSphere;if(o!==null)this.boundingSphere=o.clone();return this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Va{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=Ri()}onUploadCallback(){}set needsUpdate(e){if(e===!0)this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){if(e.arrayBuffers===void 0)e.arrayBuffers={};let t=nd(this.array);if(e.arrayBuffers[t]===void 0)e.arrayBuffers[t]=this.array.slice(0).buffer;let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){if(e.arrayBuffers===void 0)e.arrayBuffers={};let t=nd(this.array);if(e.arrayBuffers[t]===void 0)e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function nd(e){if(e.buffer._uuid===void 0)e.buffer._uuid=Ri();if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength)return e.buffer._uuid;return e.buffer._uuid+":"+e.byteOffset+":"+e.byteLength}var Cn=new I;class Fr{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?ll(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyMatrix4(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.applyNormalMatrix(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Cn.fromBufferAttribute(this,t),Cn.transformDirection(e),this.setXYZ(t,Cn.x,Cn.y,Cn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];if(this.normalized)n=this._denormalize(n);return n}setComponent(e,t,n){if(this.normalized)n=this._normalize(n);return this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];if(this.normalized)t=this._denormalize(t);return t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];if(this.normalized)t=this._denormalize(t);return t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];if(this.normalized)t=this._denormalize(t);return t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];if(this.normalized)t=this._denormalize(t);return t}setXY(e,t,n){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n);return this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i);return this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s);return this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){Ta("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new _t(new this.array.constructor(t),this.itemSize,this.normalized)}else{if(e.interleavedBuffers===void 0)e.interleavedBuffers={};if(e.interleavedBuffers[this.data.uuid]===void 0)e.interleavedBuffers[this.data.uuid]=this.data.clone(e);return new Fr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(e){if(e===void 0){Ta("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else{if(e.interleavedBuffers===void 0)e.interleavedBuffers={};if(e.interleavedBuffers[this.data.uuid]===void 0)e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Lh(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Dh(e,this.data.array)}}var gc=new I,T0=new I,A0=new Ke;class Kn{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=gc.subVectors(n,t).cross(T0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(gc),s=this.normal.dot(i);if(s===0){if(this.distanceToPoint(e.start)===0)return t.copy(e.start);return null}let r=-(e.start.dot(this.normal)+this.constant)/s;if(n===!0&&(r<0||r>1))return null;return t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||A0.getNormalMatrix(e),i=this.coplanarPoint(gc).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}var R0=0;class In extends Ai{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=Ri(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Re(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){if(this._alphaTest>0!==e>0)this.version++;this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e===void 0)return;for(let t in e){let n=e[t];if(n===void 0){ze(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){ze(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}if(i&&i.isColor)i.set(n);else if(i&&i.isVector2&&(n&&n.isVector2)||i&&i.isEuler&&(n&&n.isEuler)||i&&i.isVector3&&(n&&n.isVector3))i.copy(n);else this[t]=n}}toJSON(e){let t=e===void 0||typeof e==="string";if(t)e={textures:{},images:{}};let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if(n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor)n.color=this.color.getHex();if(this.roughness!==void 0)n.roughness=this.roughness;if(this.metalness!==void 0)n.metalness=this.metalness;if(this.sheen!==void 0)n.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)n.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)n.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)n.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)n.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)n.specular=this.specular.getHex();if(this.specularIntensity!==void 0)n.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)n.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)n.shininess=this.shininess;if(this.clearcoat!==void 0)n.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)n.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)n.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid;if(this.dispersion!==void 0)n.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)n.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)n.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)n.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid;if(this.anisotropy!==void 0)n.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)n.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid;if(this.map&&this.map.isTexture)n.map=this.map.toJSON(e).uuid;if(this.matcap&&this.matcap.isTexture)n.matcap=this.matcap.toJSON(e).uuid;if(this.alphaMap&&this.alphaMap.isTexture)n.alphaMap=this.alphaMap.toJSON(e).uuid;if(this.lightMap&&this.lightMap.isTexture)n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)n.roughnessMap=this.roughnessMap.toJSON(e).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)n.metalnessMap=this.metalnessMap.toJSON(e).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)n.emissiveMap=this.emissiveMap.toJSON(e).uuid;if(this.specularMap&&this.specularMap.isTexture)n.specularMap=this.specularMap.toJSON(e).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)n.specularColorMap=this.specularColorMap.toJSON(e).uuid;if(this.envMap&&this.envMap.isTexture){if(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0)n.combine=this.combine}if(this.envMapRotation!==void 0)n.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)n.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)n.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)n.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)n.gradientMap=this.gradientMap.toJSON(e).uuid;if(this.transmission!==void 0)n.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)n.transmissionMap=this.transmissionMap.toJSON(e).uuid;if(this.thickness!==void 0)n.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)n.thicknessMap=this.thicknessMap.toJSON(e).uuid;if(this.attenuationDistance!==void 0)n.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)n.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)n.size=this.size;if(this.sizeAttenuation!==void 0)n.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)n.clippingPlanes=this.clippingPlanes.map((s)=>s.toJSON());if(this.rotation!==void 0)n.rotation=this.rotation;if(this.depthPacking!==void 0)n.depthPacking=this.depthPacking;if(this.linewidth!==void 0)n.linewidth=this.linewidth;if(this.linecap!==void 0)n.linecap=this.linecap;if(this.linejoin!==void 0)n.linejoin=this.linejoin;if(this.dashSize!==void 0)n.dashSize=this.dashSize;if(this.gapSize!==void 0)n.gapSize=this.gapSize;if(this.scale!==void 0)n.scale=this.scale;if(this.wireframe!==void 0)n.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)n.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)n.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)n.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)n.flatShading=this.flatShading;if(this.fog!==void 0)n.fog=this.fog;if(Object.keys(this.userData).length>0)n.userData=this.userData;function i(s){let r=[];for(let a in s){let o=s[a];delete o.metadata,r.push(o)}return r}if(t){let s=i(e.textures),r=i(e.images);if(s.length>0)n.textures=s;if(r.length>0)n.images=r}return n}fromJSON(e,t){if(e.uuid!==void 0)this.uuid=e.uuid;if(e.name!==void 0)this.name=e.name;if(e.color!==void 0&&this.color!==void 0)this.color.setHex(e.color);if(e.roughness!==void 0)this.roughness=e.roughness;if(e.metalness!==void 0)this.metalness=e.metalness;if(e.sheen!==void 0)this.sheen=e.sheen;if(e.sheenColor!==void 0)this.sheenColor=new Re().setHex(e.sheenColor);if(e.sheenRoughness!==void 0)this.sheenRoughness=e.sheenRoughness;if(e.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(e.emissive);if(e.specular!==void 0&&this.specular!==void 0)this.specular.setHex(e.specular);if(e.specularIntensity!==void 0)this.specularIntensity=e.specularIntensity;if(e.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(e.specularColor);if(e.shininess!==void 0)this.shininess=e.shininess;if(e.clearcoat!==void 0)this.clearcoat=e.clearcoat;if(e.clearcoatRoughness!==void 0)this.clearcoatRoughness=e.clearcoatRoughness;if(e.diffuseRoughness!==void 0)this.diffuseRoughness=e.diffuseRoughness;if(e.dispersion!==void 0)this.dispersion=e.dispersion;if(e.retroreflectivity!==void 0)this.retroreflectivity=e.retroreflectivity;if(e.iridescence!==void 0)this.iridescence=e.iridescence;if(e.iridescenceIOR!==void 0)this.iridescenceIOR=e.iridescenceIOR;if(e.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum;if(e.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum;if(e.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1];if(e.transmission!==void 0)this.transmission=e.transmission;if(e.thickness!==void 0)this.thickness=e.thickness;if(e.attenuationDistance!==void 0)this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance;if(e.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(e.attenuationColor);if(e.anisotropy!==void 0)this.anisotropy=e.anisotropy;if(e.anisotropyRotation!==void 0)this.anisotropyRotation=e.anisotropyRotation;if(e.fog!==void 0)this.fog=e.fog;if(e.flatShading!==void 0)this.flatShading=e.flatShading;if(e.blending!==void 0)this.blending=e.blending;if(e.combine!==void 0)this.combine=e.combine;if(e.side!==void 0)this.side=e.side;if(e.shadowSide!==void 0)this.shadowSide=e.shadowSide;if(e.opacity!==void 0)this.opacity=e.opacity;if(e.transparent!==void 0)this.transparent=e.transparent;if(e.alphaTest!==void 0)this.alphaTest=e.alphaTest;if(e.alphaHash!==void 0)this.alphaHash=e.alphaHash;if(e.depthFunc!==void 0)this.depthFunc=e.depthFunc;if(e.depthTest!==void 0)this.depthTest=e.depthTest;if(e.depthWrite!==void 0)this.depthWrite=e.depthWrite;if(e.colorWrite!==void 0)this.colorWrite=e.colorWrite;if(e.clippingPlanes!==void 0)this.clippingPlanes=e.clippingPlanes.map((n)=>new Kn().fromJSON(n));if(e.clipIntersection!==void 0)this.clipIntersection=e.clipIntersection;if(e.clipShadows!==void 0)this.clipShadows=e.clipShadows;if(e.depthPacking!==void 0)this.depthPacking=e.depthPacking;if(e.blendSrc!==void 0)this.blendSrc=e.blendSrc;if(e.blendDst!==void 0)this.blendDst=e.blendDst;if(e.blendEquation!==void 0)this.blendEquation=e.blendEquation;if(e.blendSrcAlpha!==void 0)this.blendSrcAlpha=e.blendSrcAlpha;if(e.blendDstAlpha!==void 0)this.blendDstAlpha=e.blendDstAlpha;if(e.blendEquationAlpha!==void 0)this.blendEquationAlpha=e.blendEquationAlpha;if(e.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(e.blendColor);if(e.blendAlpha!==void 0)this.blendAlpha=e.blendAlpha;if(e.stencilWriteMask!==void 0)this.stencilWriteMask=e.stencilWriteMask;if(e.stencilFunc!==void 0)this.stencilFunc=e.stencilFunc;if(e.stencilRef!==void 0)this.stencilRef=e.stencilRef;if(e.stencilFuncMask!==void 0)this.stencilFuncMask=e.stencilFuncMask;if(e.stencilFail!==void 0)this.stencilFail=e.stencilFail;if(e.stencilZFail!==void 0)this.stencilZFail=e.stencilZFail;if(e.stencilZPass!==void 0)this.stencilZPass=e.stencilZPass;if(e.stencilWrite!==void 0)this.stencilWrite=e.stencilWrite;if(e.wireframe!==void 0)this.wireframe=e.wireframe;if(e.wireframeLinewidth!==void 0)this.wireframeLinewidth=e.wireframeLinewidth;if(e.wireframeLinecap!==void 0)this.wireframeLinecap=e.wireframeLinecap;if(e.wireframeLinejoin!==void 0)this.wireframeLinejoin=e.wireframeLinejoin;if(e.rotation!==void 0)this.rotation=e.rotation;if(e.linewidth!==void 0)this.linewidth=e.linewidth;if(e.linecap!==void 0)this.linecap=e.linecap;if(e.linejoin!==void 0)this.linejoin=e.linejoin;if(e.dashSize!==void 0)this.dashSize=e.dashSize;if(e.gapSize!==void 0)this.gapSize=e.gapSize;if(e.scale!==void 0)this.scale=e.scale;if(e.polygonOffset!==void 0)this.polygonOffset=e.polygonOffset;if(e.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=e.polygonOffsetFactor;if(e.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=e.polygonOffsetUnits;if(e.dithering!==void 0)this.dithering=e.dithering;if(e.alphaToCoverage!==void 0)this.alphaToCoverage=e.alphaToCoverage;if(e.premultipliedAlpha!==void 0)this.premultipliedAlpha=e.premultipliedAlpha;if(e.forceSinglePass!==void 0)this.forceSinglePass=e.forceSinglePass;if(e.allowOverride!==void 0)this.allowOverride=e.allowOverride;if(e.visible!==void 0)this.visible=e.visible;if(e.toneMapped!==void 0)this.toneMapped=e.toneMapped;if(e.userData!==void 0)this.userData=e.userData;if(e.vertexColors!==void 0)if(typeof e.vertexColors==="number")this.vertexColors=e.vertexColors>0;else this.vertexColors=e.vertexColors;if(e.size!==void 0)this.size=e.size;if(e.sizeAttenuation!==void 0)this.sizeAttenuation=e.sizeAttenuation;if(e.map!==void 0)this.map=t[e.map]||null;if(e.matcap!==void 0)this.matcap=t[e.matcap]||null;if(e.alphaMap!==void 0)this.alphaMap=t[e.alphaMap]||null;if(e.bumpMap!==void 0)this.bumpMap=t[e.bumpMap]||null;if(e.bumpScale!==void 0)this.bumpScale=e.bumpScale;if(e.normalMap!==void 0)this.normalMap=t[e.normalMap]||null;if(e.normalMapType!==void 0)this.normalMapType=e.normalMapType;if(e.normalScale!==void 0){let n=e.normalScale;if(Array.isArray(n)===!1)n=[n,n];this.normalScale=new _e().fromArray(n)}if(e.displacementMap!==void 0)this.displacementMap=t[e.displacementMap]||null;if(e.displacementScale!==void 0)this.displacementScale=e.displacementScale;if(e.displacementBias!==void 0)this.displacementBias=e.displacementBias;if(e.roughnessMap!==void 0)this.roughnessMap=t[e.roughnessMap]||null;if(e.metalnessMap!==void 0)this.metalnessMap=t[e.metalnessMap]||null;if(e.emissiveMap!==void 0)this.emissiveMap=t[e.emissiveMap]||null;if(e.emissiveIntensity!==void 0)this.emissiveIntensity=e.emissiveIntensity;if(e.specularMap!==void 0)this.specularMap=t[e.specularMap]||null;if(e.specularIntensityMap!==void 0)this.specularIntensityMap=t[e.specularIntensityMap]||null;if(e.specularColorMap!==void 0)this.specularColorMap=t[e.specularColorMap]||null;if(e.envMap!==void 0)this.envMap=t[e.envMap]||null;if(e.envMapRotation!==void 0)this.envMapRotation.fromArray(e.envMapRotation);if(e.envMapIntensity!==void 0)this.envMapIntensity=e.envMapIntensity;if(e.reflectivity!==void 0)this.reflectivity=e.reflectivity;if(e.refractionRatio!==void 0)this.refractionRatio=e.refractionRatio;if(e.lightMap!==void 0)this.lightMap=t[e.lightMap]||null;if(e.lightMapIntensity!==void 0)this.lightMapIntensity=e.lightMapIntensity;if(e.aoMap!==void 0)this.aoMap=t[e.aoMap]||null;if(e.aoMapIntensity!==void 0)this.aoMapIntensity=e.aoMapIntensity;if(e.gradientMap!==void 0)this.gradientMap=t[e.gradientMap]||null;if(e.clearcoatMap!==void 0)this.clearcoatMap=t[e.clearcoatMap]||null;if(e.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null;if(e.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null;if(e.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new _e().fromArray(e.clearcoatNormalScale);if(e.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null;if(e.iridescenceMap!==void 0)this.iridescenceMap=t[e.iridescenceMap]||null;if(e.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null;if(e.transmissionMap!==void 0)this.transmissionMap=t[e.transmissionMap]||null;if(e.thicknessMap!==void 0)this.thicknessMap=t[e.thicknessMap]||null;if(e.anisotropyMap!==void 0)this.anisotropyMap=t[e.anisotropyMap]||null;if(e.sheenColorMap!==void 0)this.sheenColorMap=t[e.sheenColorMap]||null;if(e.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){if(e===!0)this.version++}}var Xi=new I,_c=new I,To=new I,Ao=new I;class ji{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Xi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);if(n<0)return t.copy(this.origin);return t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Xi.subVectors(e,this.origin).dot(this.direction);if(t<0)return this.origin.distanceToSquared(e);return Xi.copy(this.origin).addScaledVector(this.direction,t),Xi.distanceToSquared(e)}distanceSqToSegment(e,t,n,i){_c.copy(e).add(t).multiplyScalar(0.5),To.copy(t).sub(e).normalize(),Ao.copy(this.origin).sub(_c);let s=e.distanceTo(t)*0.5,r=-this.direction.dot(To),a=Ao.dot(this.direction),o=-Ao.dot(To),l=Ao.lengthSq(),c=Math.abs(1-r*r),h,u,d,f;if(c>0)if(h=r*o-a,u=r*a-o,f=s*c,h>=0)if(u>=-f)if(u<=f){let _=1/c;h*=_,u*=_,d=h*(h+r*u+2*a)+u*(r*h+u+2*o)+l}else u=s,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*o)+l;else u=-s,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*o)+l;else if(u<=-f)h=Math.max(0,-(-r*s+a)),u=h>0?-s:Math.min(Math.max(-s,-o),s),d=-h*h+u*(u+2*o)+l;else if(u<=f)h=0,u=Math.min(Math.max(-s,-o),s),d=u*(u+2*o)+l;else h=Math.max(0,-(r*s+a)),u=h>0?s:Math.min(Math.max(-s,-o),s),d=-h*h+u*(u+2*o)+l;else u=r>0?-s:s,h=Math.max(0,-(r*u+a)),d=-h*h+u*(u+2*o)+l;if(n)n.copy(this.origin).addScaledVector(this.direction,h);if(i)i.copy(_c).addScaledVector(To,u);return d}intersectSphere(e,t){if(e.radius<0)return null;Xi.subVectors(e.center,this.origin);let n=Xi.dot(this.direction),i=Xi.dot(Xi)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),a=n-r,o=n+r;if(o<0)return null;if(a<0)return this.at(o,t);return this.at(a,t)}intersectsSphere(e){if(e.radius<0)return!1;return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0){if(e.distanceToPoint(this.origin)===0)return 0;return null}let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);if(n===null)return null;return this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);if(t===0)return!0;if(e.normal.dot(this.direction)*t<0)return!0;return!1}intersectBox(e,t){let n,i,s,r,a,o,l=1/this.direction.x,c=1/this.direction.y,h=1/this.direction.z,u=this.origin;if(l>=0)n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l;else n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l;if(c>=0)s=(e.min.y-u.y)*c,r=(e.max.y-u.y)*c;else s=(e.max.y-u.y)*c,r=(e.min.y-u.y)*c;if(n>r||s>i)return null;if(s>n||isNaN(n))n=s;if(r<i||isNaN(i))i=r;if(h>=0)a=(e.min.z-u.z)*h,o=(e.max.z-u.z)*h;else a=(e.max.z-u.z)*h,o=(e.min.z-u.z)*h;if(n>o||a>i)return null;if(a>n||n!==n)n=a;if(o<i||i!==i)i=o;if(i<0)return null;return this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Xi)!==null}intersectTriangle(e,t,n,i,s){let r=this.origin,a=this.direction,o=a.x,l=a.y,c=a.z,h=e.x-r.x,u=e.y-r.y,d=e.z-r.z,f=t.x-r.x,_=t.y-r.y,x=t.z-r.z,p=n.x-r.x,m=n.y-r.y,v=n.z-r.z,w=Math.abs(o),b=Math.abs(l),T=Math.abs(c),E,g,y,P,D,C,O,U,N,W,Q,z;if(w>=b&&w>=T)if(y=o,C=h,N=f,z=p,o>=0)E=l,g=c,P=u,D=d,O=_,U=x,W=m,Q=v;else E=c,g=l,P=d,D=u,O=x,U=_,W=v,Q=m;else if(b>=T)if(y=l,C=u,N=_,z=m,l>=0)E=c,g=o,P=d,D=h,O=x,U=f,W=v,Q=p;else E=o,g=c,P=h,D=d,O=f,U=x,W=p,Q=v;else if(y=c,C=d,N=x,z=v,c>=0)E=o,g=l,P=h,D=u,O=f,U=_,W=p,Q=m;else E=l,g=o,P=u,D=h,O=_,U=f,W=m,Q=p;if(y===0)return null;let ie=E/y,Y=g/y,ne=1/y,Pe=P-ie*C,Ce=D-Y*C,ee=O-ie*N,le=U-Y*N,De=W-ie*z,Oe=Q-Y*z,ke=De*le-Oe*ee,Ue=Pe*Oe-Ce*De,pt=ee*Ce-le*Pe;if(i){if(ke<0||Ue<0||pt<0)return null}else if((ke<0||Ue<0||pt<0)&&(ke>0||Ue>0||pt>0))return null;let et=ke+Ue+pt;if(et===0)return null;let Ze=ne*(ke*C+Ue*N+pt*z);if(et>0?Ze<0:Ze>0)return null;return this.at(Ze/et,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Hn extends In{constructor(e){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}var id=new Ae,zs=new ji,Ro=new kn,sd=new I,Co=new I,Io=new I,Po=new I,rd=new I,ad=new I,od=new I,Lo=new _e,Do=new _e,No=new _e,xc=new mt,Uo=new mt,ld=new I,Fo=new I;class st extends zt{constructor(e=new Ot,t=new Hn){super();this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let i=this.geometry,s=i.attributes[e],r=i.morphAttributes[e],a=i.morphTargetsRelative;n.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Uo.setScalar(0);for(let l=0,c=r.length;l<c;l++){let h=o[l];if(h===0)continue;if(xc.fromBufferAttribute(r[l],t),a)Uo.addScaledVector(xc,h);else Uo.addScaledVector(xc.sub(n),h)}n.add(Uo)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;if(i===void 0)return;if(n.boundingSphere===null)n.computeBoundingSphere();if(Ro.copy(n.boundingSphere),Ro.applyMatrix4(s),zs.copy(e.ray).recast(e.near),Ro.containsPoint(zs.origin)===!1){if(zs.intersectSphere(Ro,sd)===null)return;if(zs.origin.distanceToSquared(sd)>(e.far-e.near)**2)return}if(id.copy(s).invert(),zs.copy(e.ray).applyMatrix4(id),n.boundingBox!==null){if(zs.intersectsBox(n.boundingBox)===!1)return}this._computeIntersections(e,t,zs)}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,a=s.index,o=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,h=s.attributes.normal,u=s.groups,d=s.drawRange;if(a!==null)if(Array.isArray(r))for(let f=0,_=u.length;f<_;f++){let x=u[f],p=r[x.materialIndex],m=Math.max(x.start,d.start),v=Math.min(a.count,Math.min(x.start+x.count,d.start+d.count));for(let w=m,b=v;w<b;w+=3){let T=a.getX(w),E=a.getX(w+1),g=a.getX(w+2);if(i=Oo(this,p,e,n,l,c,h,T,E,g),i)i.faceIndex=Math.floor(w/3),i.face.materialIndex=x.materialIndex,t.push(i)}}else{let f=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let x=f,p=_;x<p;x+=3){let m=a.getX(x),v=a.getX(x+1),w=a.getX(x+2);if(i=Oo(this,r,e,n,l,c,h,m,v,w),i)i.faceIndex=Math.floor(x/3),t.push(i)}}else if(o!==void 0)if(Array.isArray(r))for(let f=0,_=u.length;f<_;f++){let x=u[f],p=r[x.materialIndex],m=Math.max(x.start,d.start),v=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let w=m,b=v;w<b;w+=3){let T=w,E=w+1,g=w+2;if(i=Oo(this,p,e,n,l,c,h,T,E,g),i)i.faceIndex=Math.floor(w/3),i.face.materialIndex=x.materialIndex,t.push(i)}}else{let f=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let x=f,p=_;x<p;x+=3){let m=x,v=x+1,w=x+2;if(i=Oo(this,r,e,n,l,c,h,m,v,w),i)i.faceIndex=Math.floor(x/3),t.push(i)}}}}function C0(e,t,n,i,s,r,a,o){let l;if(t.side===1)l=i.intersectTriangle(a,r,s,!0,o);else l=i.intersectTriangle(s,r,a,t.side===0,o);if(l===null)return null;Fo.copy(o),Fo.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(Fo);if(c<n.near||c>n.far)return null;return{distance:c,point:Fo.clone(),object:e}}function Oo(e,t,n,i,s,r,a,o,l,c){e.getVertexAttribute("position",o,Co),e.getVertexAttribute("position",l,Io),e.getVertexAttribute("position",c,Po);let h=C0(e,t,n,i,Co,Io,Po,ld);if(h){let u=new I;if($i.getBarycoord(ld,Co,Io,Po,u),s)e.getVertexAttribute("uv",o,Lo),e.getVertexAttribute("uv",l,Do),e.getVertexAttribute("uv",c,No),h.uv=new _e().addScaledVector(Lo,u.x).addScaledVector(Do,u.y).addScaledVector(No,u.z);if(r)e.getVertexAttribute("uv1",o,Lo),e.getVertexAttribute("uv1",l,Do),e.getVertexAttribute("uv1",c,No),h.uv1=new _e().addScaledVector(Lo,u.x).addScaledVector(Do,u.y).addScaledVector(No,u.z);if(a){if(e.getVertexAttribute("normal",o,rd),e.getVertexAttribute("normal",l,ad),e.getVertexAttribute("normal",c,od),h.normal=new I().addScaledVector(rd,u.x).addScaledVector(ad,u.y).addScaledVector(od,u.z),h.normal.dot(i.direction)>0)h.normal.multiplyScalar(-1)}let d={a:o,b:l,c,normal:new I,materialIndex:0};$i.getNormal(Co,Io,Po,d.normal),h.face=d,h.barycoord=u}return h}var ga=new mt,cd=new mt,hd=new mt,ud=new mt,_a=new mt,Bo=new I,yc=new kn,dd=new Ae,vc=new ji;class Or extends st{constructor(e,t){super(e,t);this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode="attached",this.bindMatrix=new Ae,this.bindMatrixInverse=new Ae,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;if(this.boundingBox===null)this.boundingBox=new ti;this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Bo),this.boundingBox.expandByPoint(Bo)}computeBoundingSphere(){let e=this.geometry;if(this.boundingSphere===null)this.boundingSphere=new kn;this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Bo),this.boundingSphere.expandByPoint(Bo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;if(n===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(yc.copy(this.boundingSphere),yc.applyMatrix4(i),e.ray.intersectsSphere(yc)===!1)return;if(dd.copy(i).invert(),vc.copy(e.ray).applyMatrix4(dd),this.boundingBox!==null){if(vc.intersectsBox(this.boundingBox)===!1)return}this._computeIntersections(e,t,vc)}getVertexAttribute(e,t,n){if(super.getVertexAttribute(e,t,n),e==="position")this.applyBoneTransform(t,n);else if(e==="normal"||e==="tangent")_a.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,_a),n.x=_a.x,n.y=_a.y,n.z=_a.z;return n}bind(e,t){if(this.skeleton=e,t===void 0)this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld;this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new mt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();if(s!==1/0)e.multiplyScalar(s);else e.set(1,0,0,0);t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.bindMode==="attached")this.bindMatrixInverse.copy(this.matrixWorld).invert();else if(this.bindMode==="detached")this.bindMatrixInverse.copy(this.bindMatrix).invert();else ze("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;if(cd.fromBufferAttribute(i.attributes.skinIndex,e),hd.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4)ga.copy(t),t.set(0,0,0,0);else ga.set(t.x,t.y,t.z,1),t.set(0,0,0);ga.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let r=hd.getComponent(s);if(r!==0){let a=cd.getComponent(s);ud.copy(ga).applyMatrix4(n.boneInverses[a]).applyMatrix4(n.bones[a].matrixWorld),t.addScaledVector(ud,r)}}if(t.isVector4)t.w=ga.w;return t.applyMatrix4(this.bindMatrixInverse)}}class Ys extends zt{constructor(){super();this.isBone=!0,this.type="Bone"}}class Qi extends tn{constructor(e=null,t=1,n=1,i,s,r,a,o,l=1003,c=1003,h,u){super(null,r,a,o,l,c,i,s,h,u);this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}var fd=new Ae,I0=new Ae;class Zs{constructor(e=[],t=[]){this.uuid=Ri(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){ze("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ae)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ae;if(this.bones[e])n.copy(this.bones[e].matrixWorld).invert();this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];if(n)n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];if(n){if(n.parent&&n.parent.isBone)n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld);else n.matrix.copy(n.matrixWorld);n.matrix.decompose(n.position,n.quaternion,n.scale)}}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=e.length;s<r;s++){let a=e[s]?e[s].matrixWorld:I0;fd.multiplyMatrices(a,t[s]),fd.toArray(n,s*16)}if(i!==null)i.needsUpdate=!0}clone(){return new Zs(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new Qi(t,e,e,1023,1015);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}return}dispose(){if(this.boneTexture!==null)this.boneTexture.dispose(),this.boneTexture=null;if(this.previousBoneTexture!==null)this.previousBoneTexture.dispose(),this.previousBoneTexture=null}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],r=t[s];if(r===void 0)ze("Skeleton: No bone found with UUID:",s),r=new Ys;this.bones.push(r),this.boneInverses.push(new Ae().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let r=t[i];e.bones.push(r.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}}class Dn extends _t{constructor(e,t,n,i=1){super(e,t,n);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}var Sr=new Ae,pd=new Ae,zo=[],md=new ti,P0=new Ae,xa=new st,ya=new kn;class Br extends st{constructor(e,t,n){super(e,t);this.isInstancedMesh=!0,this.instanceMatrix=new Dn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,P0)}computeBoundingBox(){let e=this.geometry,t=this.count;if(this.boundingBox===null)this.boundingBox=new ti;if(e.boundingBox===null)e.computeBoundingBox();this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sr),md.copy(e.boundingBox).applyMatrix4(Sr),this.boundingBox.union(md)}computeBoundingSphere(){let e=this.geometry,t=this.count;if(this.boundingSphere===null)this.boundingSphere=new kn;if(e.boundingSphere===null)e.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sr),ya.copy(e.boundingSphere).applyMatrix4(Sr),this.boundingSphere.union(ya)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){if(this.instanceColor===null)return t.setRGB(1,1,1);else return t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=e*s+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(xa.geometry=this.geometry,xa.material=this.material,xa.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(ya.copy(this.boundingSphere),ya.applyMatrix4(n),e.ray.intersectsSphere(ya)===!1)return;for(let s=0;s<i;s++){this.getMatrixAt(s,Sr),pd.multiplyMatrices(n,Sr),xa.matrixWorld=pd,xa.raycast(e,zo);for(let r=0,a=zo.length;r<a;r++){let o=zo[r];o.instanceId=s,o.object=this,t.push(o)}zo.length=0}}setColorAt(e,t){if(this.instanceColor===null)this.instanceColor=new Dn(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;if(this.morphTexture===null)this.morphTexture=new Qi(new Float32Array(i*this.count),i,this.count,1028,1015);let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let a=this.geometry.morphTargetsRelative?1:1-r,o=i*e;return s[o]=a,s.set(n,o+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null;if(this.previousMorphTexture!==null)this.previousMorphTexture.dispose(),this.previousMorphTexture=null}}var ks=new kn,L0=new _e(0.5,0.5),ko=new I;class Gs{constructor(e=new Kn,t=new Kn,n=new Kn,i=new Kn,s=new Kn,r=new Kn){this.planes=[e,t,n,i,s,r]}set(e,t,n,i,s,r){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2000,n=!1){let i=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],_=s[9],x=s[10],p=s[11],m=s[12],v=s[13],w=s[14],b=s[15];if(i[0].setComponents(l-r,d-c,p-f,b-m).normalize(),i[1].setComponents(l+r,d+c,p+f,b+m).normalize(),i[2].setComponents(l+a,d+h,p+_,b+v).normalize(),i[3].setComponents(l-a,d-h,p-_,b-v).normalize(),n)i[4].setComponents(o,u,x,w).normalize(),i[5].setComponents(l-o,d-u,p-x,b-w).normalize();else if(i[4].setComponents(l-o,d-u,p-x,b-w).normalize(),t===2000)i[5].setComponents(l+o,d+u,p+x,b+w).normalize();else if(t===2001)i[5].setComponents(o,u,x,w).normalize();else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0){if(e.boundingSphere===null)e.computeBoundingSphere();ks.copy(e.boundingSphere).applyMatrix4(e.matrixWorld)}else{let t=e.geometry;if(t.boundingSphere===null)t.computeBoundingSphere();ks.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ks)}intersectsSprite(e){ks.center.set(0,0,0);let t=L0.distanceTo(e.center);return ks.radius=0.7071067811865476+t,ks.applyMatrix4(e.matrixWorld),this.intersectsSphere(ks)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(ko.x=i.normal.x>0?e.max.x:e.min.x,ko.y=i.normal.y>0?e.max.y:e.min.y,ko.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ko)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var gd=new Ae;class hl{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let s=t[i];if(gd.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0)n[i]=new Gs;n[i].setFromProjectionMatrix(gd,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++){if(t[i]===void 0)t[i]=new Gs;t[i].copy(n[i])}return this._count=e._count,this}clone(){return new hl().copy(this)}}class Wa extends In{constructor(e){super();this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Re(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}var Yo=new I,Zo=new I,_d=new Ae,va=new ji,Ho=new kn,Mc=new I,xd=new I;class zr extends zt{constructor(e=new Ot,t=new Wa){super();this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Yo.fromBufferAttribute(t,i-1),Zo.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Yo.distanceTo(Zo);e.setAttribute("lineDistance",new lt(n,1))}else ze("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null)n.computeBoundingSphere();if(Ho.copy(n.boundingSphere),Ho.applyMatrix4(i),Ho.radius+=s,e.ray.intersectsSphere(Ho)===!1)return;_d.copy(i).invert(),va.copy(e.ray).applyMatrix4(_d);let a=s/i.getMaxScaleOnAxis(),o=a*a,l=this.isLineSegments?2:1,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,r.start),f=Math.min(c.count,r.start+r.count);for(let _=d,x=f-1;_<x;_+=l){let p=c.getX(_),m=c.getX(_+1),v=Go(this,e,va,o,p,m,_);if(v)t.push(v)}if(this.isLineLoop){let _=c.getX(f-1),x=c.getX(d),p=Go(this,e,va,o,_,x,f-1);if(p)t.push(p)}}else{let d=Math.max(0,r.start),f=Math.min(u.count,r.start+r.count);for(let _=d,x=f-1;_<x;_+=l){let p=Go(this,e,va,o,_,_+1,_);if(p)t.push(p)}if(this.isLineLoop){let _=Go(this,e,va,o,f-1,d,f-1);if(_)t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function Go(e,t,n,i,s,r,a){let o=e.geometry.attributes.position;if(Yo.fromBufferAttribute(o,s),Zo.fromBufferAttribute(o,r),n.distanceSqToSegment(Yo,Zo,Mc,xd)>i)return;Mc.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Mc);if(c<t.near||c>t.far)return;return{distance:c,point:xd.clone().applyMatrix4(e.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:e}}var yd=new I,vd=new I;class ul extends zr{constructor(e,t){super(e,t);this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)yd.fromBufferAttribute(t,i),vd.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+yd.distanceTo(vd);e.setAttribute("lineDistance",new lt(n,1))}else ze("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class dl extends zr{constructor(e,t){super(e,t);this.isLineLoop=!0,this.type="LineLoop"}}class Xa extends In{constructor(e){super();this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Re(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}var Md=new Ae,Ac=new ji,Vo=new kn,Wo=new I;class fl extends zt{constructor(e=new Ot,t=new Xa){super();this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null)n.computeBoundingSphere();if(Vo.copy(n.boundingSphere),Vo.applyMatrix4(i),Vo.radius+=s,e.ray.intersectsSphere(Vo)===!1)return;Md.copy(i).invert(),Ac.copy(e.ray).applyMatrix4(Md);let a=s/i.getMaxScaleOnAxis(),o=a*a,l=n.index,h=n.attributes.position;if(l!==null){let u=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let f=u,_=d;f<_;f++){let x=l.getX(f);Wo.fromBufferAttribute(h,x),Sd(Wo,x,o,i,e,t,this)}}else{let u=Math.max(0,r.start),d=Math.min(h.count,r.start+r.count);for(let f=u,_=d;f<_;f++)Wo.fromBufferAttribute(h,f),Sd(Wo,f,o,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function Sd(e,t,n,i,s,r,a){let o=Ac.distanceSqToPoint(e);if(o<n){let l=new I;Ac.closestPointToPoint(e,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class pl extends tn{constructor(e=[],t=301,n,i,s,r,a,o,l,c){super(e,t,n,i,s,r,a,o,l,c);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class ml extends tn{constructor(e,t,n,i,s,r,a,o,l){super(e,t,n,i,s,r,a,o,l);this.isCanvasTexture=!0,this.needsUpdate=!0}}class ys extends tn{constructor(e,t,n=1014,i,s,r,a=1003,o=1003,l,c=1026,h=1){if(c!==1026&&c!==1027)throw Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:h};super(u,i,s,r,a,o,c,n,l);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ba(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class gl extends ys{constructor(e,t=1014,n=301,i,s,r=1003,a=1003,o,l=1026){let c={width:e,height:e,depth:1},h=[c,c,c,c,c,c];super(e,e,t,n,i,s,r,a,o,l);this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class _l extends tn{constructor(e=null){super();this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Ci extends Ot{constructor(e=1,t=1,n=1,i=1,s=1,r=1){super();this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};let a=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);let o=[],l=[],c=[],h=[],u=0,d=0;f("z","y","x",-1,-1,n,t,e,r,s,0),f("z","y","x",1,-1,n,t,-e,r,s,1),f("x","z","y",1,1,e,n,t,i,r,2),f("x","z","y",1,-1,e,n,-t,i,r,3),f("x","y","z",1,-1,e,t,n,i,s,4),f("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(o),this.setAttribute("position",new lt(l,3)),this.setAttribute("normal",new lt(c,3)),this.setAttribute("uv",new lt(h,2));function f(_,x,p,m,v,w,b,T,E,g,y){let P=w/E,D=b/g,C=w/2,O=b/2,U=T/2,N=E+1,W=g+1,Q=0,z=0,ie=new I;for(let Y=0;Y<W;Y++){let ne=Y*D-O;for(let Pe=0;Pe<N;Pe++){let Ce=Pe*P-C;ie[_]=Ce*m,ie[x]=ne*v,ie[p]=U,l.push(ie.x,ie.y,ie.z),ie[_]=0,ie[x]=0,ie[p]=T>0?1:-1,c.push(ie.x,ie.y,ie.z),h.push(Pe/E),h.push(1-Y/g),Q+=1}}for(let Y=0;Y<g;Y++)for(let ne=0;ne<E;ne++){let Pe=u+ne+N*Y,Ce=u+ne+N*(Y+1),ee=u+(ne+1)+N*(Y+1),le=u+(ne+1)+N*Y;o.push(Pe,Ce,le),o.push(Ce,ee,le),z+=6}a.addGroup(d,z,y),d+=z,u+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ci(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class qa extends Ot{constructor(e=1,t=1,n=4,i=8,s=1){super();this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:i,heightSegments:s},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),s=Math.max(1,Math.floor(s));let r=[],a=[],o=[],l=[],c=t/2,h=Math.PI/2*e,u=t,d=2*h+u,f=n*2+s,_=i+1,x=new I,p=new I;for(let m=0;m<=f;m++){let v=0,w=0,b=0,T=0;if(m<=n){let y=m/n,P=y*Math.PI/2;w=-c-e*Math.cos(P),b=e*Math.sin(P),T=-e*Math.cos(P),v=y*h}else if(m<=n+s){let y=(m-n)/s;w=-c+y*t,b=e,T=0,v=h+y*u}else{let y=(m-n-s)/n,P=y*Math.PI/2;w=c+e*Math.sin(P),b=e*Math.cos(P),T=e*Math.sin(P),v=h+u+y*h}let E=Math.max(0,Math.min(1,v/d)),g=0;if(m===0)g=-0.5/i;else if(m===f)g=0.5/i;for(let y=0;y<=i;y++){let P=y/i,D=P*Math.PI*2,C=Math.sin(D),O=Math.cos(D);p.x=-b*O,p.y=w,p.z=b*C,a.push(p.x,p.y,p.z),x.set(-b*O,T,b*C),x.normalize(),o.push(x.x,x.y,x.z),l.push(P+g,E)}if(m>0){let y=(m-1)*_;for(let P=0;P<i;P++){let D=y+P,C=y+P+1,O=m*_+P,U=m*_+P+1;r.push(D,C,O),r.push(C,U,O)}}}this.setIndex(r),this.setAttribute("position",new lt(a,3)),this.setAttribute("normal",new lt(o,3)),this.setAttribute("uv",new lt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qa(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class $a extends Ot{constructor(e=1,t=32,n=0,i=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let s=[],r=[],a=[],o=[],l=new I,c=new _e;r.push(0,0,0),a.push(0,0,1),o.push(0.5,0.5);for(let h=0,u=3;h<=t;h++,u+=3){let d=n+h/t*i;l.x=e*Math.cos(d),l.y=e*Math.sin(d),r.push(l.x,l.y,l.z),a.push(0,0,1),c.x=(r[u]/e+1)/2,c.y=(r[u+1]/e+1)/2,o.push(c.x,c.y)}for(let h=1;h<=t;h++)s.push(h,h+1,0);this.setIndex(s),this.setAttribute("position",new lt(r,3)),this.setAttribute("normal",new lt(a,3)),this.setAttribute("uv",new lt(o,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $a(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class kr extends Ot{constructor(e=1,t=1,n=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o};let l=this;i=Math.floor(i),s=Math.floor(s);let c=[],h=[],u=[],d=[],f=0,_=[],x=n/2,p=0;if(m(),r===!1){if(e>0)v(!0);if(t>0)v(!1)}this.setIndex(c),this.setAttribute("position",new lt(h,3)),this.setAttribute("normal",new lt(u,3)),this.setAttribute("uv",new lt(d,2));function m(){let w=new I,b=new I,T=0,E=(t-e)/n;for(let g=0;g<=s;g++){let y=[],P=g/s,D=P*(t-e)+e;for(let C=0;C<=i;C++){let O=C/i,U=O*o+a,N=Math.sin(U),W=Math.cos(U);b.x=D*N,b.y=-P*n+x,b.z=D*W,h.push(b.x,b.y,b.z),w.set(N,E,W).normalize(),u.push(w.x,w.y,w.z),d.push(O,1-P),y.push(f++)}_.push(y)}for(let g=0;g<i;g++)for(let y=0;y<s;y++){let P=_[y][g],D=_[y+1][g],C=_[y+1][g+1],O=_[y][g+1];if(e>0||y!==0)c.push(P,D,O),T+=3;if(t>0||y!==s-1)c.push(D,C,O),T+=3}l.addGroup(p,T,0),p+=T}function v(w){let b=f,T=new _e,E=new I,g=0,y=w===!0?e:t,P=w===!0?1:-1;for(let C=1;C<=i;C++)h.push(0,x*P,0),u.push(0,P,0),d.push(0.5,0.5),f++;let D=f;for(let C=0;C<=i;C++){let U=C/i*o+a,N=Math.cos(U),W=Math.sin(U);E.x=y*W,E.y=x*P,E.z=y*N,h.push(E.x,E.y,E.z),u.push(0,P,0),T.x=N*0.5+0.5,T.y=W*0.5*P+0.5,d.push(T.x,T.y),f++}for(let C=0;C<i;C++){let O=b+C,U=D+C;if(w===!0)c.push(U,U+1,O);else c.push(U+1,U,O);g+=3}l.addGroup(p,g,w===!0?1:2),p+=g}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new kr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class mi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ze("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)n=this.getPoint(r/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,s=n.length,r;if(t)r=t;else r=e*n[s-1];let a=0,o=s-1,l;while(a<=o)if(i=Math.floor(a+(o-a)/2),l=n[i]-r,l<0)a=i+1;else if(l>0)o=i-1;else{o=i;break}if(i=o,n[i]===r)return i/(s-1);let c=n[i],u=n[i+1]-c,d=(r-c)/u;return(i+d)/(s-1)}getTangent(e,t){let i=e-0.0001,s=e+0.0001;if(i<0)i=0;if(s>1)s=1;let r=this.getPoint(i),a=this.getPoint(s),o=t||(r.isVector2?new _e:new I);return o.copy(a).sub(r).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,i=[],s=[],r=[],a=new I,o=new Ae;for(let d=0;d<=e;d++){let f=d/e;i[d]=this.getTangentAt(f,new I)}s[0]=new I,r[0]=new I;let l=Number.MAX_VALUE,c=Math.abs(i[0].x),h=Math.abs(i[0].y),u=Math.abs(i[0].z);if(c<=l)l=c,n.set(1,0,0);if(h<=l)l=h,n.set(0,1,0);if(u<=l)n.set(0,0,1);a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),r[0].crossVectors(i[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),r[d]=r[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();let f=Math.acos(Qe(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(o.makeRotationAxis(a,f))}r[d].crossVectors(i[d],s[d])}if(t===!0){let d=Math.acos(Qe(s[0].dot(s[e]),-1,1));if(d/=e,i[0].dot(a.crossVectors(s[0],s[e]))>0)d=-d;for(let f=1;f<=e;f++)s[f].applyMatrix4(o.makeRotationAxis(i[f],d*f)),r[f].crossVectors(i[f],s[f])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class xl extends mi{constructor(e=0,t=0,n=1,i=1,s=0,r=Math.PI*2,a=!1,o=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=a,this.aRotation=o}getPoint(e,t=new _e){let n=t,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;while(s<0)s+=i;while(s>i)s-=i;if(s<Number.EPSILON)if(r)s=0;else s=i;if(this.aClockwise===!0&&!r)if(s===i)s=-i;else s=s-i;let a=this.aStartAngle+e*s,o=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let c=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=o-this.aX,d=l-this.aY;o=u*c-d*h+this.aX,l=u*h+d*c+this.aY}return n.set(o,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Oh extends xl{constructor(e,t,n,i,s,r){super(e,t,n,n,i,s,r);this.isArcCurve=!0,this.type="ArcCurve"}}function Bh(){let e=0,t=0,n=0,i=0;function s(r,a,o,l){e=r,t=o,n=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,s(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return e+t*r+n*a+i*o}}}var bd=new I,wd=new I,Sc=new Bh,bc=new Bh,wc=new Bh;class Ks extends mi{constructor(e=[],t=!1,n="centripetal",i=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new I){let n=t,i=this.points,s=i.length,r=(s-(this.closed?0:1))*e,a=Math.floor(r),o=r-a;if(this.closed)a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s;else if(o===0&&a===s-1)a=s-2,o=1;let l,c;if(this.closed||a>0)l=i[(a-1)%s];else wd.subVectors(i[0],i[1]).add(i[0]),l=wd;let h=i[a%s],u=i[(a+1)%s];if(this.closed||a+2<s)c=i[(a+2)%s];else bd.subVectors(i[s-1],i[s-2]).add(i[s-1]),c=bd;if(this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?0.5:0.25,f=Math.pow(l.distanceToSquared(h),d),_=Math.pow(h.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(c),d);if(_<0.0001)_=1;if(f<0.0001)f=_;if(x<0.0001)x=_;Sc.initNonuniformCatmullRom(l.x,h.x,u.x,c.x,f,_,x),bc.initNonuniformCatmullRom(l.y,h.y,u.y,c.y,f,_,x),wc.initNonuniformCatmullRom(l.z,h.z,u.z,c.z,f,_,x)}else if(this.curveType==="catmullrom")Sc.initCatmullRom(l.x,h.x,u.x,c.x,this.tension),bc.initCatmullRom(l.y,h.y,u.y,c.y,this.tension),wc.initCatmullRom(l.z,h.z,u.z,c.z,this.tension);return n.set(Sc.calc(o),bc.calc(o),wc.calc(o)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new I().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Ed(e,t,n,i,s){let r=(i-t)*0.5,a=(s-n)*0.5,o=e*e,l=e*o;return(2*n-2*i+r+a)*l+(-3*n+3*i-2*r-a)*o+r*e+n}function D0(e,t){let n=1-e;return n*n*t}function N0(e,t){return 2*(1-e)*e*t}function U0(e,t){return e*e*t}function wa(e,t,n,i){return D0(e,t)+N0(e,n)+U0(e,i)}function F0(e,t){let n=1-e;return n*n*n*t}function O0(e,t){let n=1-e;return 3*n*n*e*t}function B0(e,t){return 3*(1-e)*e*e*t}function z0(e,t){return e*e*e*t}function Ea(e,t,n,i,s){return F0(e,t)+O0(e,n)+B0(e,i)+z0(e,s)}class zh extends mi{constructor(e=new _e,t=new _e,n=new _e,i=new _e){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new _e){let n=t,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(Ea(e,i.x,s.x,r.x,a.x),Ea(e,i.y,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class kh extends mi{constructor(e=new I,t=new I,n=new I,i=new I){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new I){let n=t,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(Ea(e,i.x,s.x,r.x,a.x),Ea(e,i.y,s.y,r.y,a.y),Ea(e,i.z,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Hh extends mi{constructor(e=new _e,t=new _e){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new _e){let n=t;if(e===1)n.copy(this.v2);else n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1);return n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new _e){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Gh extends mi{constructor(e=new I,t=new I){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let n=t;if(e===1)n.copy(this.v2);else n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1);return n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Vh extends mi{constructor(e=new _e,t=new _e,n=new _e){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new _e){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(wa(e,i.x,s.x,r.x),wa(e,i.y,s.y,r.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class yl extends mi{constructor(e=new I,t=new I,n=new I){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(wa(e,i.x,s.x,r.x),wa(e,i.y,s.y,r.y),wa(e,i.z,s.z,r.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Wh extends mi{constructor(e=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new _e){let n=t,i=this.points,s=(i.length-1)*e,r=Math.floor(s),a=s-r,o=i[r===0?r:r-1],l=i[r],c=i[r>i.length-2?i.length-1:r+1],h=i[r>i.length-3?i.length-1:r+2];return n.set(Ed(a,o.x,l.x,c.x,h.x),Ed(a,o.y,l.y,c.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new _e().fromArray(i))}return this}}var k0=Object.freeze({__proto__:null,ArcCurve:Oh,CatmullRomCurve3:Ks,CubicBezierCurve:zh,CubicBezierCurve3:kh,EllipseCurve:xl,LineCurve:Hh,LineCurve3:Gh,QuadraticBezierCurve:Vh,QuadraticBezierCurve3:yl,SplineCurve:Wh});class Js extends Ot{constructor(e=1,t=1,n=1,i=1){super();this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,r=t/2,a=Math.floor(n),o=Math.floor(i),l=a+1,c=o+1,h=e/a,u=t/o,d=[],f=[],_=[],x=[];for(let p=0;p<c;p++){let m=p*u-r;for(let v=0;v<l;v++){let w=v*h-s;f.push(w,-m,0),_.push(0,0,1),x.push(v/a),x.push(1-p/o)}}for(let p=0;p<o;p++)for(let m=0;m<a;m++){let v=m+l*p,w=m+l*(p+1),b=m+1+l*(p+1),T=m+1+l*p;d.push(v,w,T),d.push(w,b,T)}this.setIndex(d),this.setAttribute("position",new lt(f,3)),this.setAttribute("normal",new lt(_,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Js(e.width,e.height,e.widthSegments,e.heightSegments)}}class js extends Ot{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,r=0,a=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let o=Math.min(r+a,Math.PI),l=0,c=[],h=new I,u=new I,d=[],f=[],_=[],x=[];for(let p=0;p<=n;p++){let m=[],v=p/n,w=r+v*a,b=e*Math.cos(w),T=Math.sqrt(e*e-b*b),E=0;if(p===0&&r===0)E=0.5/t;else if(p===n&&o===Math.PI)E=-0.5/t;for(let g=0;g<=t;g++){let y=g/t,P=i+y*s;h.x=-T*Math.cos(P),h.y=b,h.z=T*Math.sin(P),f.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),x.push(y+E,1-v),m.push(l++)}c.push(m)}for(let p=0;p<n;p++)for(let m=0;m<t;m++){let v=c[p][m+1],w=c[p][m],b=c[p+1][m],T=c[p+1][m+1];if(p!==0||r>0)d.push(v,w,T);if(p!==n-1||o<Math.PI)d.push(w,b,T)}this.setIndex(d),this.setAttribute("position",new lt(f,3)),this.setAttribute("normal",new lt(_,3)),this.setAttribute("uv",new lt(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new js(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Ya extends Ot{constructor(e=new yl(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),t=64,n=1,i=8,s=!1){super();this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let r=e.computeFrenetFrames(t,s);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let a=new I,o=new I,l=new _e,c=new I,h=[],u=[],d=[],f=[];_(),this.setIndex(f),this.setAttribute("position",new lt(h,3)),this.setAttribute("normal",new lt(u,3)),this.setAttribute("uv",new lt(d,2));function _(){for(let v=0;v<t;v++)x(v);x(s===!1?t:0),m(),p()}function x(v){c=e.getPointAt(v/t,c);let w=r.normals[v],b=r.binormals[v];for(let T=0;T<=i;T++){let E=T/i*Math.PI*2,g=Math.sin(E),y=-Math.cos(E);o.x=y*w.x+g*b.x,o.y=y*w.y+g*b.y,o.z=y*w.z+g*b.z,o.normalize(),u.push(o.x,o.y,o.z),a.x=c.x+n*o.x,a.y=c.y+n*o.y,a.z=c.z+n*o.z,h.push(a.x,a.y,a.z)}}function p(){for(let v=1;v<=t;v++)for(let w=1;w<=i;w++){let b=(i+1)*(v-1)+(w-1),T=(i+1)*v+(w-1),E=(i+1)*v+w,g=(i+1)*(v-1)+w;f.push(b,T,g),f.push(T,E,g)}}function m(){for(let v=0;v<=t;v++)for(let w=0;w<=i;w++)l.x=v/t,l.y=w/i,d.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Ya(new k0[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class vl extends In{constructor(e){super();this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Re(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}}function Qs(e){let t={};for(let n in e){t[n]={};for(let i in e[n]){let s=e[n][i];if(Td(s))if(s.isRenderTargetTexture)ze("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null;else t[n][i]=s.clone();else if(Array.isArray(s))if(Td(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[n][i]=r}else t[n][i]=s.slice();else t[n][i]=s}}return t}function An(e){let t={};for(let n=0;n<e.length;n++){let i=Qs(e[n]);for(let s in i)t[s]=i[s]}return t}function Td(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function H0(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Xh(e){let t=e.getRenderTarget();if(t===null)return e.outputColorSpace;if(t.isXRRenderTarget===!0)return t.texture.colorSpace;return ot.workingColorSpace}var Lf={clone:Qs,merge:An},G0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,V0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class gi extends In{constructor(e){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=G0,this.fragmentShader=V0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0)this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Qs(e.uniforms),this.uniformsGroups=H0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let r=this.uniforms[i].value;if(r&&r.isTexture)t.uniforms[i]={type:"t",value:r.toJSON(e).uuid};else if(r&&r.isColor)t.uniforms[i]={type:"c",value:r.getHex()};else if(r&&r.isVector2)t.uniforms[i]={type:"v2",value:r.toArray()};else if(r&&r.isVector3)t.uniforms[i]={type:"v3",value:r.toArray()};else if(r&&r.isVector4)t.uniforms[i]={type:"v4",value:r.toArray()};else if(r&&r.isMatrix3)t.uniforms[i]={type:"m3",value:r.toArray()};else if(r&&r.isMatrix4)t.uniforms[i]={type:"m4",value:r.toArray()};else t.uniforms[i]={value:r}}if(Object.keys(this.defines).length>0)t.defines=this.defines;t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)if(this.extensions[i]===!0)n[i]=!0;if(Object.keys(n).length>0)t.extensions=n;return t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Re().setHex(i.value);break;case"v2":this.uniforms[n].value=new _e().fromArray(i.value);break;case"v3":this.uniforms[n].value=new I().fromArray(i.value);break;case"v4":this.uniforms[n].value=new mt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Ke().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Ae().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0)this.defines=e.defines;if(e.vertexShader!==void 0)this.vertexShader=e.vertexShader;if(e.fragmentShader!==void 0)this.fragmentShader=e.fragmentShader;if(e.glslVersion!==void 0)this.glslVersion=e.glslVersion;if(e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];if(e.lights!==void 0)this.lights=e.lights;if(e.clipping!==void 0)this.clipping=e.clipping;return this}}class qh extends gi{constructor(e){super(e);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class yn extends In{constructor(e){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Re(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Bt extends yn{constructor(e){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new _e(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Re(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Re(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Re(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){if(this._anisotropy>0!==e>0)this.version++;this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){if(this._clearcoat>0!==e>0)this.version++;this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){if(this._diffuseRoughness>0!==e>0)this.version++;this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){if(this._iridescence>0!==e>0)this.version++;this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){if(this._dispersion>0!==e>0)this.version++;this._dispersion=e}get reflectivity(){return Qe(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+0.4*e)/(1-0.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){if(this._retroreflectivity>0!==e>0)this.version++;this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){if(this._sheen>0!==e>0)this.version++;this._sheen=e}get transmission(){return this._transmission}set transmission(e){if(this._transmission>0!==e>0)this.version++;this._transmission=e}get iridescenceThicknessRange(){return Jn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Jn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Ml extends In{constructor(e){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Re(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Re(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jn,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class er extends In{constructor(e){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class $h extends In{constructor(e){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function fs(e,t){if(!e||e.constructor===t)return e;if(typeof t.BYTES_PER_ELEMENT==="number")return new t(e);return Array.prototype.slice.call(e)}function Ma(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function W0(e){function t(s,r){return e[s]-e[r]}let n=e.length,i=Array(n);for(let s=0;s!==n;++s)i[s]=s;return i.sort(t),i}function Ad(e,t,n){let i=e.length,s=new e.constructor(i);for(let r=0,a=0;a!==i;++r){let o=n[r]*t;for(let l=0;l!==t;++l)s[a++]=e[o+l]}return s}function X0(e,t,n,i){let s=1,r=e[0];while(r!==void 0&&r[i]===void 0)r=e[s++];if(r===void 0)return;let a=r[i];if(a===void 0)return;if(Array.isArray(a))do{if(a=r[i],a!==void 0)t.push(r.time),n.push(...a);r=e[s++]}while(r!==void 0);else if(a.toArray!==void 0)do{if(a=r[i],a!==void 0)t.push(r.time),a.toArray(n,n.length);r=e[s++]}while(r!==void 0);else do{if(a=r[i],a!==void 0)t.push(r.time),n.push(a);r=e[s++]}while(r!==void 0)}class es{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let r;t:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=t[++n],e<i)break e}r=t.length;break t}if(!(e>=s)){let a=t[1];if(e<a)n=2,s=a;for(let o=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===o)break;if(i=s,s=t[--n-1],e>=s)break e}r=n,n=0;break t}break n}while(n<r){let a=n+r>>>1;if(e<t[a])r=a;else n=a+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class Yh extends es{constructor(e,t,n,i){super(e,t,n,i);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,a=i[s],o=i[r];if(a===void 0)switch(this.getSettings_().endingStart){case 2401:s=e,a=2*t-n;break;case 2402:s=i.length-2,a=t+i[s]-i[s+1];break;default:s=e,a=n}if(o===void 0)switch(this.getSettings_().endingEnd){case 2401:r=e,o=2*n-t;break;case 2402:r=1,o=n+i[1]-i[0];break;default:r=e-1,o=t}let l=(n-t)*0.5,c=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(o-n),this._offsetPrev=s*c,this._offsetNext=r*c}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,o=e*a,l=o-a,c=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,f=(n-t)/(i-t),_=f*f,x=_*f,p=-u*x+2*u*_-u*f,m=(1+u)*x+(-1.5-2*u)*_+(-0.5+u)*f+1,v=(-1-d)*x+(1.5+d)*_+0.5*f,w=d*x-d*_;for(let b=0;b!==a;++b)s[b]=p*r[c+b]+m*r[l+b]+v*r[o+b]+w*r[h+b];return s}}class Zh extends es{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,o=e*a,l=o-a,c=(n-t)/(i-t),h=1-c;for(let u=0;u!==a;++u)s[u]=r[l+u]*h+r[o+u]*c;return s}}class Kh extends es{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class Jh extends es{interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,o=e*a,l=o-a,c=this.inTangents,h=this.outTangents;if(!c||!h){let f=(n-t)/(i-t),_=1-f;for(let x=0;x!==a;++x)s[x]=r[l+x]*_+r[o+x]*f;return s}let u=a*2,d=e-1;for(let f=0;f!==a;++f){let _=r[l+f],x=r[o+f],p=d*u+f*2,m=h[p],v=h[p+1],w=e*u+f*2,b=c[w],T=c[w+1],E=$0(n,t,m,b,i);s[f]=Df(E,_,v,T,x)}return s}}function Df(e,t,n,i,s){let r=1-e;return r*r*r*t+3*r*r*e*n+3*r*e*e*i+e*e*e*s}function q0(e,t,n,i,s){let r=1-e;return 3*r*r*(n-t)+6*r*e*(i-n)+3*e*e*(s-i)}function $0(e,t,n,i,s){let r=(e-t)/(s-t);for(let a=0;a<8;a++){let o=Df(r,t,n,i,s)-e;if(Math.abs(o)<0.0000000001)break;let l=q0(r,t,n,i,s);if(Math.abs(l)<0.0000000001)break;r=Math.max(0,Math.min(1,r-o/l))}return r}class Gn{constructor(e,t,n,i){if(e===void 0)throw Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=fs(t,this.TimeBufferType),this.values=fs(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:fs(e.times,Array),values:fs(e.values,Array)};let i=e.getInterpolation();if(i!==e.DefaultInterpolation)n.interpolation=i;if(Ma(e.settings))n.settings={inTangents:fs(e.settings.inTangents,Array),outTangents:fs(e.settings.outTangents,Array)}}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Kh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Zh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Yh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Jh(this.times,this.values,this.getValueSize(),e);if(this.settings)t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents;return t}setInterpolation(e){let t;switch(e){case 2300:t=this.InterpolantFactoryMethodDiscrete;break;case 2301:t=this.InterpolantFactoryMethodLinear;break;case 2302:t=this.InterpolantFactoryMethodSmooth;break;case 2303:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(n);return ze("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;if(Ma(this.settings))Rd(this.settings.inTangents,e),Rd(this.settings.outTangents,e)}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;if(Ma(this.settings))Cd(this.settings.inTangents,e),Cd(this.settings.outTangents,e)}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;while(s!==i&&n[s]<e)++s;while(r!==-1&&n[r]>t)--r;if(++r,s!==0||r!==i){if(s>=r)r=Math.max(r,1),s=r-1;let a=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*a,r*a)}return this}validate(){let e=!0,t=this.getValueSize();if(t-Math.floor(t)!==0)$e("KeyframeTrack: Invalid value size in track.",this),e=!1;let n=this.times,i=this.values,s=n.length;if(s===0)$e("KeyframeTrack: Track is empty.",this),e=!1;let r=null;for(let a=0;a!==s;a++){let o=n[a];if(typeof o==="number"&&isNaN(o)){$e("KeyframeTrack: Time is not a valid number.",this,a,o),e=!1;break}if(r!==null&&r>o){$e("KeyframeTrack: Out of order keys.",this,a,o,r),e=!1;break}r=o}if(i!==void 0){if(Km(i))for(let a=0,o=i.length;a!==o;++a){let l=i[a];if(isNaN(l)){$e("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===2302,s=e.length-1,r=1;for(let a=1;a<s;++a){let o=!1,l=e[a],c=e[a+1];if(l!==c&&(a!==1||l!==e[0]))if(!i){let h=a*n,u=h-n,d=h+n;for(let f=0;f!==n;++f){let _=t[h+f];if(_!==t[u+f]||_!==t[d+f]){o=!0;break}}}else o=!0;if(o){if(a!==r){e[r]=e[a];let h=a*n,u=r*n;for(let d=0;d!==n;++d)t[u+d]=t[h+d]}++r}}if(s>0){e[r]=e[s];for(let a=s*n,o=r*n,l=0;l!==n;++l)t[o+l]=t[a+l];++r}if(r!==e.length)this.times=e.slice(0,r),this.values=t.slice(0,r*n);else this.times=e,this.values=t;return this}clone(){let e=this.times.slice(),t=this.values.slice(),i=new this.constructor(this.name,e,t);if(i.createInterpolant=this.createInterpolant,Ma(this.settings))i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return i}}function Rd(e,t){for(let n=0,i=e.length;n!==i;n+=2)e[n]+=t}function Cd(e,t){for(let n=0,i=e.length;n!==i;n+=2)e[n]*=t}Gn.prototype.ValueTypeName="";Gn.prototype.TimeBufferType=Float32Array;Gn.prototype.ValueBufferType=Float32Array;Gn.prototype.DefaultInterpolation=2301;class vs extends Gn{constructor(e,t,n){super(e,t,n)}}vs.prototype.ValueTypeName="bool";vs.prototype.ValueBufferType=Array;vs.prototype.DefaultInterpolation=2300;vs.prototype.InterpolantFactoryMethodLinear=void 0;vs.prototype.InterpolantFactoryMethodSmooth=void 0;class Sl extends Gn{constructor(e,t,n,i){super(e,t,n,i)}}Sl.prototype.ValueTypeName="color";class Ms extends Gn{constructor(e,t,n,i){super(e,t,n,i)}}Ms.prototype.ValueTypeName="number";class jh extends es{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,o=(n-t)/(i-t),l=e*a;for(let c=l+a;l!==c;l+=4)Ft.slerpFlat(s,0,r,l-a,r,l,o);return s}}class Ss extends Gn{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new jh(this.times,this.values,this.getValueSize(),e)}}Ss.prototype.ValueTypeName="quaternion";Ss.prototype.InterpolantFactoryMethodSmooth=void 0;class bs extends Gn{constructor(e,t,n){super(e,t,n)}}bs.prototype.ValueTypeName="string";bs.prototype.ValueBufferType=Array;bs.prototype.DefaultInterpolation=2300;bs.prototype.InterpolantFactoryMethodLinear=void 0;bs.prototype.InterpolantFactoryMethodSmooth=void 0;class tr extends Gn{constructor(e,t,n,i){super(e,t,n,i)}}tr.prototype.ValueTypeName="vector";class bl{constructor(e="",t=-1,n=[],i=2500){if(this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Ri(),this.userData={},this.duration<0)this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let r=0,a=n.length;r!==a;++r)t.push(Z0(n[r]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s.userData=JSON.parse(e.userData||"{}"),s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let s=0,r=n.length;s!==r;++s)t.push(Gn.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,r=[];for(let a=0;a<s;a++){let o=[],l=[];o.push((a+s-1)%s,a,(a+1)%s),l.push(0,1,0);let c=W0(o);if(o=Ad(o,1,c),l=Ad(l,1,c),!i&&o[0]===0)o.push(s),l.push(l[0]);r.push(new Ms(".morphTargetInfluences["+t[a].name+"]",o,l).scale(1/n))}return new this(e,-1,r)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let a=0,o=e.length;a<o;a++){let l=e[a],c=l.name.match(s);if(c&&c.length>1){let h=c[1],u=i[h];if(!u)i[h]=u=[];u.push(l)}}let r=[];for(let a in i)r.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return r}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function Y0(e){switch(e.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ms;case"vector":case"vector2":case"vector3":case"vector4":return tr;case"color":return Sl;case"quaternion":return Ss;case"bool":case"boolean":return vs;case"string":return bs}throw Error("THREE.KeyframeTrack: Unsupported typeName: "+e)}function Z0(e){if(e.type===void 0)throw Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=Y0(e.type);if(e.times===void 0){let i=[],s=[];X0(e.keys,i,s,"value"),e.times=i,e.values=s}let n;if(t.parse!==void 0)n=t.parse(e);else n=new t(e.name,e.times,e.values,e.interpolation);if(Ma(e.settings))n.settings={inTangents:fs(e.settings.inTangents,Float32Array),outTangents:fs(e.settings.outTangents,Float32Array)};return n}var bi={enabled:!1,files:{},add:function(e,t){if(this.enabled===!1)return;if(Id(e))return;this.files[e]=t},get:function(e){if(this.enabled===!1)return;if(Id(e))return;return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Id(e){try{let t=e.slice(e.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch(t){return!1}}class Qh{constructor(e,t,n){let i=this,s=!1,r=0,a=0,o=void 0,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(c){if(a++,s===!1){if(i.onStart!==void 0)i.onStart(c,r,a)}s=!0},this.itemEnd=function(c){if(r++,i.onProgress!==void 0)i.onProgress(c,r,a);if(r===a){if(s=!1,i.onLoad!==void 0)i.onLoad()}},this.itemError=function(c){if(i.onError!==void 0)i.onError(c)},this.resolveURL=function(c){if(c=c.normalize("NFC"),o)return o(c);return c},this.setURLModifier=function(c){return o=c,this},this.addHandler=function(c,h){return l.push(c,h),this},this.removeHandler=function(c){let h=l.indexOf(c);if(h!==-1)l.splice(h,2);return this},this.getHandler=function(c){for(let h=0,u=l.length;h<u;h+=2){let d=l[h],f=l[h+1];if(d.global)d.lastIndex=0;if(d.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var Nf=new Qh;class ts{constructor(e){if(this.manager=e!==void 0?e:Nf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}}ts.DEFAULT_MATERIAL_NAME="__DEFAULT";var qi={};class Uf extends Error{constructor(e,t){super(e);this.response=t}}class Za extends ts{constructor(e){super(e);this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){if(e===void 0)e="";if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=bi.get(`file:${e}`);if(s!==void 0){this.manager.itemStart(e),setTimeout(()=>{if(t)t(s);this.manager.itemEnd(e)},0);return}if(qi[e]!==void 0){qi[e].push({onLoad:t,onProgress:n,onError:i});return}qi[e]=[],qi[e].push({onLoad:t,onProgress:n,onError:i});let r=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,o=this.responseType;fetch(r).then((l)=>{if(l.status===200||l.status===0){if(l.status===0)ze("FileLoader: HTTP Status 0 received.");if(typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let c=qi[e],h=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=u?parseInt(u):0,f=d!==0,_=0,x=new ReadableStream({start(p){m();function m(){h.read().then(({done:v,value:w})=>{if(v)p.close();else{_+=w.byteLength;let b=new ProgressEvent("progress",{lengthComputable:f,loaded:_,total:d});for(let T=0,E=c.length;T<E;T++){let g=c[T];if(g.onProgress)g.onProgress(b)}p.enqueue(w),m()}},(v)=>{p.error(v)})}}});return new Response(x)}else throw new Uf(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then((l)=>{switch(o){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then((c)=>new DOMParser().parseFromString(c,a));case"json":return l.json();default:if(a==="")return l.text();else{let h=/charset="?([^;"\s]*)"?/i.exec(a),u=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(u);return l.arrayBuffer().then((f)=>d.decode(f))}}}).then((l)=>{bi.add(`file:${e}`,l);let c=qi[e];delete qi[e];for(let h=0,u=c.length;h<u;h++){let d=c[h];if(d.onLoad)d.onLoad(l)}}).catch((l)=>{let c=qi[e];if(c===void 0)throw this.manager.itemError(e),l;delete qi[e];for(let h=0,u=c.length;h<u;h++){let d=c[h];if(d.onError)d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}var br=new WeakMap;class eu extends ts{constructor(e){super(e)}load(e,t,n,i){if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=this,r=bi.get(`image:${e}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(e),setTimeout(function(){if(t)t(r);s.manager.itemEnd(e)},0);else{let h=br.get(r);if(h===void 0)h=[],br.set(r,h);h.push({onLoad:t,onError:i})}return r}let a=Ar("img");function o(){if(c(),t)t(this);let h=br.get(this)||[];for(let u=0;u<h.length;u++){let d=h[u];if(d.onLoad)d.onLoad(this)}br.delete(this),s.manager.itemEnd(e)}function l(h){if(c(),i)i(h);bi.remove(`image:${e}`);let u=br.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];if(f.onError)f.onError(h)}br.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function c(){a.removeEventListener("load",o,!1),a.removeEventListener("error",l,!1)}if(a.addEventListener("load",o,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"){if(this.crossOrigin!==void 0)a.crossOrigin=this.crossOrigin}return bi.add(`image:${e}`,a),s.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}}class wl extends ts{constructor(e){super(e)}load(e,t,n,i){let s=new tn,r=new eu(this.manager);return r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(a){if(s.image=a,s.needsUpdate=!0,t!==void 0)t(s)},n,i),s}}class Hr extends zt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super();this.isLight=!0,this.type="Light",this.color=new Re(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class El extends Hr{constructor(e,t,n){super(e,n);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(zt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Re(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}var Ec=new Ae,Pd=new I,Ld=new I;class Ka{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new _e(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new Ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Gs,this._frameExtents=new _e(1,1),this._viewportCount=1,this._viewports=[new mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Pd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pd),Ld.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ld),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){Ec.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ec,e.coordinateSystem,e.reversedDepth);let s=this._frameExtents,r=i?i.z/s.x:1,a=i?i.w/s.y:1,o=i?i.x/s.x:0,l=i?i.y/s.y:0;if(e.coordinateSystem===2001||e.reversedDepth)t.set(0.5*r,0,0,0.5*r+o,0,0.5*a,0,0.5*a+l,0,0,1,0,0,0,0,1);else t.set(0.5*r,0,0,0.5*r+o,0,0.5*a,0,0.5*a+l,0,0,0.5,0.5,0,0,0,1);t.multiply(Ec)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}var Xo=new I,qo=new Ft,Si=new I;class Tl extends zt{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ae,this.projectionMatrix=new Ae,this.projectionMatrixInverse=new Ae,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.matrixWorld.decompose(Xo,qo,Si),Si.x===1&&Si.y===1&&Si.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(Xo,qo,Si.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let i=super.updateWorldMatrix(e,t,n);if(this.matrixWorld.decompose(Xo,qo,Si),Si.x===1&&Si.y===1&&Si.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(Xo,qo,Si.set(1,1,1)).invert();return i}clone(){return new this.constructor().copy(this)}}var ds=new I,Dd=new _e,Nd=new _e;class _n extends Tl{constructor(e=50,t=1,n=0.1,i=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=0.5*this.getFilmHeight()/e;this.fov=Hs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Sa*0.5*this.fov);return 0.5*this.getFilmHeight()/e}getEffectiveFOV(){return Hs*2*Math.atan(Math.tan(Sa*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ds.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),t.set(ds.x,ds.y).multiplyScalar(-e/ds.z),ds.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),n.set(ds.x,ds.y).multiplyScalar(-e/ds.z)}getViewSize(e,t){return this.getViewBounds(e,Dd,Nd),t.subVectors(Nd,Dd)}setViewOffset(e,t,n,i,s,r){if(this.aspect=e/t,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Sa*0.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-0.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:o,fullHeight:l}=r;s+=r.offsetX*i/o,t-=r.offsetY*n/l,i*=r.width/o,n*=r.height/l}let a=this.filmOffset;if(a!==0)s+=e*a/this.getFilmWidth();this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);if(t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null)t.object.view=Object.assign({},this.view);return t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Ff extends Ka{constructor(){super(new _n(50,1,0.5,500));this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Hs*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;if(n!==t.fov||i!==t.aspect||s!==t.far)t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix();super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}}class Al extends Hr{constructor(e,t,n=0,i=Math.PI/3,s=0,r=2){super(e,t);this.isSpotLight=!0,this.type="SpotLight",this.position.copy(zt.DEFAULT_UP),this.updateMatrix(),this.target=new zt,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Ff}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);if(t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture)t.object.map=this.map.toJSON(e).uuid;return t.object.shadow=this.shadow.toJSON(),t}}class Of extends Ka{constructor(){super(new _n(90,1,0.5,500));this.isPointLightShadow=!0}}class Gr extends Hr{constructor(e,t,n=0,i=2){super(e,t);this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Of}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class Vr extends Tl{constructor(e=-1,t=1,n=1,i=-1,s=0.1,r=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,r){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,r=n+e,a=i+t,o=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,a-=c*this.view.offsetY,o=a-c*this.view.height}this.projectionMatrix.makeOrthographic(s,r,a,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);if(t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null)t.object.view=Object.assign({},this.view);return t}}class Bf extends Ka{constructor(){super(new Vr(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class ws extends Hr{constructor(e,t){super(e,t);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(zt.DEFAULT_UP),this.updateMatrix(),this.target=new zt,this.shadow=new Bf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}class Es{static extractUrlBase(e){let t=e.lastIndexOf("/");if(t===-1)return"./";return e.slice(0,t+1)}static resolveURL(e,t){if(typeof e!=="string"||e==="")return"";if(/^https?:\/\//i.test(t)&&/^\//.test(e))t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1");if(/^(https?:)?\/\//i.test(e))return e;if(/^data:.*,.*$/i.test(e))return e;if(/^blob:.*$/i.test(e))return e;return t+e}}class Ts extends Ot{constructor(){super();this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}var Tc=new WeakMap;class Rl extends ts{constructor(e){super(e);if(this.isImageBitmapLoader=!0,typeof createImageBitmap>"u")ze("ImageBitmapLoader: createImageBitmap() not supported.");if(typeof fetch>"u")ze("ImageBitmapLoader: fetch() not supported.");this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){if(e===void 0)e="";if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=this,r=bi.get(`image-bitmap:${e}`);if(r!==void 0){if(s.manager.itemStart(e),r.then){r.then((l)=>{if(Tc.has(r)===!0){if(i)i(Tc.get(r));s.manager.itemError(e),s.manager.itemEnd(e)}else{if(t)t(l);s.manager.itemEnd(e)}});return}setTimeout(function(){if(t)t(r);s.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let o=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},s.options,{colorSpaceConversion:"none"}))}).then(function(l){if(bi.add(`image-bitmap:${e}`,l),t)t(l);return s.manager.itemEnd(e),l}).catch(function(l){if(i)i(l);Tc.set(o,l),bi.remove(`image-bitmap:${e}`),s.manager.itemError(e),s.manager.itemEnd(e)});bi.add(`image-bitmap:${e}`,o),s.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}var wr=-90,Er=1;class Ja extends zt{constructor(e,t,n){super();this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new _n(wr,Er,e,t);i.layers=this.layers,this.add(i);let s=new _n(wr,Er,e,t);s.layers=this.layers,this.add(s);let r=new _n(wr,Er,e,t);r.layers=this.layers,this.add(r);let a=new _n(wr,Er,e,t);a.layers=this.layers,this.add(a);let o=new _n(wr,Er,e,t);o.layers=this.layers,this.add(o);let l=new _n(wr,Er,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,s,r,a,o]=t;for(let l of t)this.remove(l);if(e===2000)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;if(this.coordinateSystem!==e.coordinateSystem)this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem();let[s,r,a,o,l,c]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let x=!1;if(e.isWebGLRenderer===!0)x=e.state.buffers.depth.getReversed();else x=e.reversedDepthBuffer;if(e.setRenderTarget(n,0,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,s),e.setRenderTarget(n,1,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,r),e.setRenderTarget(n,2,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,a),e.setRenderTarget(n,3,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,o),e.setRenderTarget(n,4,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,l),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,i),x&&e.autoClear===!1)e.clearDepth();e.render(t,c),e.setRenderTarget(h,u,d),e.xr.enabled=f,n.texture.needsPMREMUpdate=!0}}class tu extends _n{constructor(e=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}var nu="\\[\\]\\.:\\/",K0=new RegExp("["+nu+"]","g"),iu="[^"+nu+"]",J0="[^"+nu.replace("\\.","")+"]",j0=/((?:WC+[\/:])*)/.source.replace("WC",iu),Q0=/(WCOD+)?/.source.replace("WCOD",J0),eg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",iu),tg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",iu),ng=new RegExp("^"+j0+Q0+eg+tg+"$"),ig=["material","materials","bones","map"],$o=["__proto__","constructor","prototype"];class zf{constructor(e,t,n){let i=n||bt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];if(i!==void 0)i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class bt{constructor(e,t,n){this.path=t,this.parsedPath=n||bt.parseTrackName(t),this.node=bt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){if(!(e&&e.isAnimationObjectGroup))return new bt(e,t,n);else return new bt.Composite(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(K0,"")}static parseTrackName(e){let t=ng.exec(e);if(t===null)throw Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);if(ig.indexOf(s)!==-1)n.nodeName=n.nodeName.substring(0,i),n.objectName=s}if(n.propertyName===null||n.propertyName.length===0)throw Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let a=s[r];if(a.name===t||a.uuid===t)return a;let o=n(a.children);if(o)return o}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(!e)e=bt.findNode(this.rootNode,t.nodeName),this.node=e;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ze("PropertyBinding: No target node found for track: "+this.path+".");return}if($o.includes(n)||$o.includes(t.objectIndex)||$o.includes(i)||$o.includes(s)){$e("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){$e("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){$e("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){$e("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let c=0;c<e.length;c++)if(e[c].name===l){l=c;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){$e("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){$e("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){$e("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){$e("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[i];if(r===void 0){let l=t.nodeName;$e("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;if(this.targetObject=e,e.isMaterial===!0)a=this.Versioning.NeedsUpdate;else if(e.isObject3D===!0)a=this.Versioning.MatrixWorldNeedsUpdate;let o=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){$e("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){$e("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(e.morphTargetDictionary[s]!==void 0)s=e.morphTargetDictionary[s]}if(r[s]===void 0){$e("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}o=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else if(r.fromArray!==void 0&&r.toArray!==void 0)o=this.BindingType.HasFromToArray,this.resolvedProperty=r;else if(Array.isArray(r))o=this.BindingType.EntireArray,this.resolvedProperty=r;else this.propertyName=i;this.getValue=this.GetterByBindingType[o],this.setValue=this.SetterByBindingTypeAndVersioning[o][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}bt.Composite=zf;bt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};bt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};bt.prototype.GetterByBindingType=[bt.prototype._getValue_direct,bt.prototype._getValue_array,bt.prototype._getValue_arrayElement,bt.prototype._getValue_toArray];bt.prototype.SetterByBindingTypeAndVersioning=[[bt.prototype._setValue_direct,bt.prototype._setValue_direct_setNeedsUpdate,bt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_array,bt.prototype._setValue_array_setNeedsUpdate,bt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_arrayElement,bt.prototype._setValue_arrayElement_setNeedsUpdate,bt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[bt.prototype._setValue_fromArray,bt.prototype._setValue_fromArray_setNeedsUpdate,bt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Kv=new Float32Array(1);var Ud=new Ae;class Cl{constructor(e,t,n=0,i=1/0){this.ray=new ji(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new za,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){if(t.isPerspectiveCamera)this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,0.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t;else if(t.isOrthographicCamera)this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t;else $e("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ud.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ud),this}intersectObject(e,t=!0,n=[]){return Rc(e,this,n,t),n.sort(Fd),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)Rc(e[i],this,n,t);return n.sort(Fd),n}}function Fd(e,t){return e.distance-t.distance}function Rc(e,t,n,i){let s=!0;if(e.layers.test(t.layers)){if(e.raycast(t,n)===!1)s=!1}if(s===!0&&i===!0){let r=e.children;for(let a=0,o=r.length;a<o;a++)Rc(r[a],t,n,!0)}}class ja{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Qe(this.phi,0.000001,Math.PI-0.000001),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){if(this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0)this.theta=0,this.phi=0;else this.theta=Math.atan2(e,n),this.phi=Math.acos(Qe(t/this.radius,-1,1));return this}clone(){return new this.constructor().copy(this)}}class kf{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){if(this.elements=[1,0,0,1],e!==void 0)this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let s=this.elements;return s[0]=e,s[2]=t,s[1]=n,s[3]=i,this}}class Il extends Ai{constructor(e,t=null){super();this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(this.domElement!==null)this.disconnect();this.domElement=e}disconnect(){}dispose(){}update(){}}var Yi=sg();function sg(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),i=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;if(c<-27)i[l]=0,i[l|256]=32768,s[l]=24,s[l|256]=24;else if(c<-14)i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1;else if(c<=15)i[l]=c+15<<10,i[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13;else if(c<128)i[l]=31744,i[l|256]=64512,s[l]=24,s[l|256]=24;else i[l]=31744,i[l|256]=64512,s[l]=13,s[l|256]=13}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;while((c&8388608)===0)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)if(l!==32)o[l]=1024;return{floatView:t,uint32View:n,baseTable:i,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function rg(e){if(Math.abs(e)>65504)ze("DataUtils.toHalfFloat(): Value out of range.");e=Qe(e,-65504,65504),Yi.floatView[0]=e;let t=Yi.uint32View[0],n=t>>23&511;return Yi.baseTable[n]+((t&8388607)>>Yi.shiftTable[n])}function ag(e){let t=e>>10;return Yi.uint32View[0]=Yi.mantissaTable[Yi.offsetTable[t]+(e&1023)]+Yi.exponentTable[t],Yi.floatView[0]}class Pl{static toHalfFloat(e){return rg(e)}static fromHalfFloat(e){return ag(e)}}function su(e,t,n,i){let s=og(i);switch(n){case 1021:return e*t;case 1028:return e*t/s.components*s.byteLength;case 1029:return e*t/s.components*s.byteLength;case 1030:return e*t*2/s.components*s.byteLength;case 1031:return e*t*2/s.components*s.byteLength;case 1022:return e*t*3/s.components*s.byteLength;case 1023:return e*t*4/s.components*s.byteLength;case 1033:return e*t*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function og(e){switch(e){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));if(typeof window<"u")if(window.__THREE__)ze("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="188";function lp(){let e=null,t=!1,n=null,i=null;function s(r,a){i=e.requestAnimationFrame(s),n(r,a)}return{start:function(){if(t===!0)return;if(n===null)return;if(e===null)return;i=e.requestAnimationFrame(s),t=!0},stop:function(){if(e!==null)e.cancelAnimationFrame(i);t=!1},setAnimationLoop:function(r){n=r},setContext:function(r){e=r}}}function lg(e){let t=new WeakMap;function n(l,c){let{array:h,usage:u}=l,d=h.byteLength,f=e.createBuffer();e.bindBuffer(c,f),e.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=e.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=e.HALF_FLOAT;else if(h instanceof Uint16Array)_=e.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=e.SHORT;else if(h instanceof Uint32Array)_=e.UNSIGNED_INT;else if(h instanceof Int32Array)_=e.INT;else if(h instanceof Int8Array)_=e.BYTE;else if(h instanceof Uint8Array)_=e.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=e.UNSIGNED_BYTE;else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let{array:u,updateRanges:d}=c;if(e.bindBuffer(h,l),d.length===0)e.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let _=1;_<d.length;_++){let x=d[f],p=d[_];if(p.start<=x.start+x.count+1)x.count=Math.max(x.count,p.start+p.count-x.start);else++f,d[f]=p}d.length=f+1;for(let _=0,x=d.length;_<x;_++){let p=d[_];e.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){if(l.isInterleavedBufferAttribute)l=l.data;return t.get(l)}function a(l){if(l.isInterleavedBufferAttribute)l=l.data;let c=t.get(l);if(c)e.deleteBuffer(c.buffer),t.delete(l)}function o(l,c){if(l.isInterleavedBufferAttribute)l=l.data;if(l.isGLBufferAttribute){let u=t.get(l);if(!u||u.version<l.version)t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var cg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,hg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ug=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,pg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,mg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,gg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_g=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,xg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Mg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Sg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,wg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Eg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Tg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ag=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Cg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ig=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Pg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Lg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Dg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Ng=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ug=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Fg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Og=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bg="gl_FragColor = linearToOutputTexel( gl_FragColor );",zg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,kg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Hg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Gg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Vg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Xg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,$g=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Kg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,e_=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,t_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,n_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,i_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,s_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,r_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,a_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,o_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,l_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,c_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,h_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,u_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,d_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,f_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,p_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,m_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,g_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,__=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,x_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,y_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,v_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,M_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,S_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,b_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w_=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,E_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,T_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,A_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,R_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,C_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,I_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,P_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,L_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,D_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,N_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,U_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,F_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,O_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,B_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,z_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,k_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,H_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,G_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,V_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,W_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,X_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,q_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,$_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Y_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Z_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,K_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,J_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,j_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Q_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ex=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,nx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ix=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,sx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,rx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ox=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,lx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ux=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,px=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,mx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,gx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,_x=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,xx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Mx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Sx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,bx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ex=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Tx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ax=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Cx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ix=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Px=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Dx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nx=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ux=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ox=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,zx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,kx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Hx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,rt={alphahash_fragment:cg,alphahash_pars_fragment:hg,alphamap_fragment:ug,alphamap_pars_fragment:dg,alphatest_fragment:fg,alphatest_pars_fragment:pg,aomap_fragment:mg,aomap_pars_fragment:gg,batching_pars_vertex:_g,batching_vertex:xg,begin_vertex:yg,beginnormal_vertex:vg,bsdfs:Mg,iridescence_fragment:Sg,bumpmap_pars_fragment:bg,clipping_planes_fragment:wg,clipping_planes_pars_fragment:Eg,clipping_planes_pars_vertex:Tg,clipping_planes_vertex:Ag,color_fragment:Rg,color_pars_fragment:Cg,color_pars_vertex:Ig,color_vertex:Pg,common:Lg,defaultnormal_vertex:Dg,displacementmap_pars_vertex:Ng,displacementmap_vertex:Ug,emissivemap_fragment:Fg,emissivemap_pars_fragment:Og,colorspace_fragment:Bg,colorspace_pars_fragment:zg,envmap_fragment:kg,envmap_common_pars_fragment:Hg,envmap_pars_fragment:Gg,envmap_pars_vertex:Vg,envmap_physical_pars_fragment:e_,envmap_vertex:Wg,fog_vertex:Xg,fog_pars_vertex:qg,fog_fragment:$g,fog_pars_fragment:Yg,gradientmap_pars_fragment:Zg,lightmap_pars_fragment:Kg,lights_lambert_fragment:Jg,lights_lambert_pars_fragment:jg,lights_pars_begin:Qg,lights_toon_fragment:t_,lights_toon_pars_fragment:n_,lights_phong_fragment:i_,lights_phong_pars_fragment:s_,lights_physical_fragment:r_,lights_physical_pars_fragment:a_,lights_fragment_begin:o_,lights_fragment_maps:l_,lights_fragment_end:c_,lightprobes_pars_fragment:h_,logdepthbuf_fragment:u_,logdepthbuf_pars_fragment:d_,logdepthbuf_pars_vertex:f_,logdepthbuf_vertex:p_,map_fragment:m_,map_pars_fragment:g_,map_particle_fragment:__,map_particle_pars_fragment:x_,metalnessmap_fragment:y_,metalnessmap_pars_fragment:v_,morphinstance_vertex:M_,morphcolor_vertex:S_,morphnormal_vertex:b_,morphtarget_pars_vertex:w_,morphtarget_vertex:E_,normal_fragment_begin:T_,normal_fragment_maps:A_,normal_pars_fragment:R_,normal_pars_vertex:C_,normal_vertex:I_,normalmap_pars_fragment:P_,clearcoat_normal_fragment_begin:L_,clearcoat_normal_fragment_maps:D_,clearcoat_pars_fragment:N_,iridescence_pars_fragment:U_,opaque_fragment:F_,packing:O_,premultiplied_alpha_fragment:B_,project_vertex:z_,dithering_fragment:k_,dithering_pars_fragment:H_,roughnessmap_fragment:G_,roughnessmap_pars_fragment:V_,shadowmap_pars_fragment:W_,shadowmap_pars_vertex:X_,shadowmap_vertex:q_,shadowmask_pars_fragment:$_,skinbase_vertex:Y_,skinning_pars_vertex:Z_,skinning_vertex:K_,skinnormal_vertex:J_,specularmap_fragment:j_,specularmap_pars_fragment:Q_,tonemapping_fragment:ex,tonemapping_pars_fragment:tx,transmission_fragment:nx,transmission_pars_fragment:ix,uv_pars_fragment:sx,uv_pars_vertex:rx,uv_vertex:ax,worldpos_vertex:ox,background_vert:lx,background_frag:cx,backgroundCube_vert:hx,backgroundCube_frag:ux,cube_vert:dx,cube_frag:fx,depth_vert:px,depth_frag:mx,distance_vert:gx,distance_frag:_x,equirect_vert:xx,equirect_frag:yx,linedashed_vert:vx,linedashed_frag:Mx,meshbasic_vert:Sx,meshbasic_frag:bx,meshlambert_vert:wx,meshlambert_frag:Ex,meshmatcap_vert:Tx,meshmatcap_frag:Ax,meshnormal_vert:Rx,meshnormal_frag:Cx,meshphong_vert:Ix,meshphong_frag:Px,meshphysical_vert:Lx,meshphysical_frag:Dx,meshtoon_vert:Nx,meshtoon_frag:Ux,points_vert:Fx,points_frag:Ox,shadow_vert:Bx,shadow_frag:zx,sprite_vert:kx,sprite_frag:Hx};class Ul extends ei{constructor(e=1,t={}){super(e,e,t);this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new pl(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Ci(5,5,5),s=new gi({name:"CubemapFromEquirect",uniforms:Qs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:En,blending:Vs});s.uniforms.tEquirect.value=t;let r=new st(i,s),a=t.minFilter;if(t.minFilter===ui)t.minFilter=an;return new Ja(1,10,this).update(e,r),t.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,i);e.setRenderTarget(s)}}class lu{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Ja(1,10,null),this._boxMesh=new st(new Ci(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;if(e.mapping===Ws||e.mapping===gs){if(this._cubemapMaterial===null)this._cubemapMaterial=Gf(this._name);n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=Hf(this._name);n=this._equirectMaterial}return n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=e,s.activeMipmapLevel=t;let r=e.width>>t;e.viewport.set(0,0,r,r),s.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=Gf(this._name),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=Hf(this._name),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Nl(e,t,n){return new Ul(e,{minFilter:ui,generateMipmaps:t,type:Qn,colorSpace:zn,depthBuffer:n})}function Xr(e,t,n){return new gi({name:e,uniforms:t,vertexShader:rt.cube_vert,fragmentShader:n,side:En,blending:Vs,depthTest:!1,depthWrite:!1})}function Hf(e){return Xr(e+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Gf(e){return Xr(e+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Gx=256,Vf=256,Vx=512;class cp{constructor(e){this._cubeMapGenerator=new lu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let i=t*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,r=Math.min(Math.max(Oa(6/s),16),Gx),a=Math.min(2*r,Vf),o=2/a,l=2/r,c=Math.max(Math.sqrt(Math.max(s*s-l*l/3-o*o/6,0)),0.25*l);if(n!==null&&n.width!==r)n.dispose(),n=null;if(n===null)n=Nl(r,!1,!1),n.texture.minFilter=an;let h=this._getSourceTarget(e);if(this._blurMaterial===null)this._blurMaterial=Wx();let u=this._blurMaterial.uniforms;return u.envMap.value=h.texture,u.falloff.value=-0.5/(c*c),u.level.value=Math.log2(h.width/a),u.sourceSize.value=a,u.radius.value=r>16?Math.ceil(4*c/o):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,i=e.mapping===Ws||e.mapping===gs?t[0].width||t[0].image.width:t.width/8,s=Math.min(Math.max(Oa(i),Vf),Vx);if(this._sourceTarget!==null&&this._sourceTarget.width!==s)this._sourceTarget.dispose(),this._sourceTarget=null;if(this._sourceTarget===null)this._sourceTarget=Nl(s,!0,!1);return this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function Wx(){return Xr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var we={common:{diffuse:{value:new Re(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new _e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new Re(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Re(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Re(16777215)},opacity:{value:1},center:{value:new _e(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Pi={basic:{uniforms:An([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.fog]),vertexShader:rt.meshbasic_vert,fragmentShader:rt.meshbasic_frag},lambert:{uniforms:An([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Re(0)},envMapIntensity:{value:1}}]),vertexShader:rt.meshlambert_vert,fragmentShader:rt.meshlambert_frag},phong:{uniforms:An([we.common,we.specularmap,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.fog,we.lights,{emissive:{value:new Re(0)},specular:{value:new Re(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:rt.meshphong_vert,fragmentShader:rt.meshphong_frag},standard:{uniforms:An([we.common,we.envmap,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.roughnessmap,we.metalnessmap,we.fog,we.lights,{emissive:{value:new Re(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag},toon:{uniforms:An([we.common,we.aomap,we.lightmap,we.emissivemap,we.bumpmap,we.normalmap,we.displacementmap,we.gradientmap,we.fog,we.lights,{emissive:{value:new Re(0)}}]),vertexShader:rt.meshtoon_vert,fragmentShader:rt.meshtoon_frag},matcap:{uniforms:An([we.common,we.bumpmap,we.normalmap,we.displacementmap,we.fog,{matcap:{value:null}}]),vertexShader:rt.meshmatcap_vert,fragmentShader:rt.meshmatcap_frag},points:{uniforms:An([we.points,we.fog]),vertexShader:rt.points_vert,fragmentShader:rt.points_frag},dashed:{uniforms:An([we.common,we.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:rt.linedashed_vert,fragmentShader:rt.linedashed_frag},depth:{uniforms:An([we.common,we.displacementmap]),vertexShader:rt.depth_vert,fragmentShader:rt.depth_frag},normal:{uniforms:An([we.common,we.bumpmap,we.normalmap,we.displacementmap,{opacity:{value:1}}]),vertexShader:rt.meshnormal_vert,fragmentShader:rt.meshnormal_frag},sprite:{uniforms:An([we.sprite,we.fog]),vertexShader:rt.sprite_vert,fragmentShader:rt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:rt.background_vert,fragmentShader:rt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:rt.backgroundCube_vert,fragmentShader:rt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:rt.cube_vert,fragmentShader:rt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:rt.equirect_vert,fragmentShader:rt.equirect_frag},distance:{uniforms:An([we.common,we.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:rt.distance_vert,fragmentShader:rt.distance_frag},shadow:{uniforms:An([we.lights,we.fog,{color:{value:new Re(0)},opacity:{value:1}}]),vertexShader:rt.shadow_vert,fragmentShader:rt.shadow_frag}};Pi.physical={uniforms:An([Pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new _e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Re(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new _e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Re(0)},specularColor:{value:new Re(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new _e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:rt.meshphysical_vert,fragmentShader:rt.meshphysical_frag};var Ll={r:0,b:0,g:0},Xx=new Ae,hp=new Ke;hp.set(-1,0,0,0,1,0,0,0,1);function qx(e,t,n,i,s,r){let a=new Re(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,_=null;function x(T){let E=T.isScene===!0?T.background:null;if(E&&E.isTexture){let g=E.mapping;if((g===Ws||g===gs||g===Ia||g===Pa)&&T.backgroundBlurriness>0&&E.isPMREMTexture===!1)E=p(T);else E=t.get(E)}return E}function p(T){let E=T.background,g=f.get(T);if(g===void 0)g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},f.set(T,g);let y=T.backgroundBlurriness;if(g.texture!==E||g.version!==E.pmremVersion||g.blurriness!==y){let P=E.image;if(!(P&&(E.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;if(_===null)_=new cp(e);if(g.renderTarget=_.fromTexture(E,y,g.renderTarget),g.texture!==E){if(g.texture!==null)g.texture.removeEventListener("dispose",g.onTextureDispose);E.addEventListener("dispose",g.onTextureDispose),g.texture=E}g.version=E.pmremVersion,g.blurriness=y}return g.renderTarget.texture}function m(T){let E=!1,g=x(T);if(g===null)w(a,o);else if(g&&g.isColor)w(g,1),E=!0;let y=e.xr.getEnvironmentBlendMode();if(y==="additive")n.buffers.color.setClear(0,0,0,1,r);else if(y==="alpha-blend")n.buffers.color.setClear(0,0,0,0,r);if(e.autoClear||E)n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)}function v(T,E){let g=x(E);if(g&&g.isCubeTexture){if(c===void 0)c=new st(new Ci(1,1,1),new gi({name:"BackgroundCubeMaterial",uniforms:Qs(Pi.backgroundCube.uniforms),vertexShader:Pi.backgroundCube.vertexShader,fragmentShader:Pi.backgroundCube.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,P,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c);if(c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Xx.makeRotationFromEuler(E.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1)c.material.uniforms.backgroundRotation.value.premultiply(hp);if(c.material.toneMapped=ot.getTransfer(g.colorSpace)!==Ut,h!==g||u!==g.version||d!==e.toneMapping)c.material.needsUpdate=!0,h=g,u=g.version,d=e.toneMapping;c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null)}else if(g&&g.isTexture){if(l===void 0)l=new st(new Js(2,2),new gi({name:"BackgroundMaterial",uniforms:Qs(Pi.background.uniforms),vertexShader:Pi.background.vertexShader,fragmentShader:Pi.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l);if(l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=ot.getTransfer(g.colorSpace)!==Ut,g.matrixAutoUpdate===!0)g.updateMatrix();if(l.material.uniforms.uvTransform.value.copy(g.matrix),h!==g||u!==g.version||d!==e.toneMapping)l.material.needsUpdate=!0,h=g,u=g.version,d=e.toneMapping;l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null)}}function w(T,E){T.getRGB(Ll,Xh(e)),n.buffers.color.setClear(Ll.r,Ll.g,Ll.b,E,r)}function b(){if(c!==void 0)c.geometry.dispose(),c.material.dispose(),c=void 0;if(l!==void 0)l.geometry.dispose(),l.material.dispose(),l=void 0;if(f=new WeakMap,_!==null)_.dispose(),_=null}return{getClearColor:function(){return a},setClearColor:function(T,E=1){a.set(T),o=E,w(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,w(a,o)},render:m,addToRenderList:v,dispose:b}}function $x(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,a=!1;function o(C,O,U,N,W){let Q=!1,z=u(C,N,U,O);if(r!==z)r=z,c(r.object);if(Q=f(C,N,U,W),Q)_(C,N,U,W);if(W!==null)t.update(W,e.ELEMENT_ARRAY_BUFFER);if(Q||a){if(a=!1,b(C,O,U,N),W!==null)e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(W).buffer)}}function l(){return e.createVertexArray()}function c(C){return e.bindVertexArray(C)}function h(C){return e.deleteVertexArray(C)}function u(C,O,U,N){let W=N.wireframe===!0,Q=i[O.id];if(Q===void 0)Q={},i[O.id]=Q;let z=C.isInstancedMesh===!0?C.id:0,ie=Q[z];if(ie===void 0)ie={},Q[z]=ie;let Y=ie[U.id];if(Y===void 0)Y={},ie[U.id]=Y;let ne=Y[W];if(ne===void 0)ne=d(l()),Y[W]=ne;return ne}function d(C){let O=[],U=[],N=[];for(let W=0;W<n;W++)O[W]=0,U[W]=0,N[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:U,attributeDivisors:N,object:C,attributes:{},index:null}}function f(C,O,U,N){let W=r.attributes,Q=O.attributes,z=0,ie=U.getAttributes();for(let Y in ie)if(ie[Y].location>=0){let Pe=W[Y],Ce=Q[Y];if(Ce===void 0){if(Y==="instanceMatrix"&&C.instanceMatrix)Ce=C.instanceMatrix;if(Y==="instanceColor"&&C.instanceColor)Ce=C.instanceColor}if(Pe===void 0)return!0;if(Pe.attribute!==Ce)return!0;if(Ce&&Pe.data!==Ce.data)return!0;z++}if(r.attributesNum!==z)return!0;if(r.index!==N)return!0;return!1}function _(C,O,U,N){let W={},Q=O.attributes,z=0,ie=U.getAttributes();for(let Y in ie)if(ie[Y].location>=0){let Pe=Q[Y];if(Pe===void 0){if(Y==="instanceMatrix"&&C.instanceMatrix)Pe=C.instanceMatrix;if(Y==="instanceColor"&&C.instanceColor)Pe=C.instanceColor}let Ce={};if(Ce.attribute=Pe,Pe&&Pe.data)Ce.data=Pe.data;W[Y]=Ce,z++}r.attributes=W,r.attributesNum=z,r.index=N}function x(){let C=r.newAttributes;for(let O=0,U=C.length;O<U;O++)C[O]=0}function p(C){m(C,0)}function m(C,O){let{newAttributes:U,enabledAttributes:N,attributeDivisors:W}=r;if(U[C]=1,N[C]===0)e.enableVertexAttribArray(C),N[C]=1;if(W[C]!==O)e.vertexAttribDivisor(C,O),W[C]=O}function v(){let{newAttributes:C,enabledAttributes:O}=r;for(let U=0,N=O.length;U<N;U++)if(O[U]!==C[U])e.disableVertexAttribArray(U),O[U]=0}function w(C,O,U,N,W,Q,z){if(z===!0)e.vertexAttribIPointer(C,O,U,W,Q);else e.vertexAttribPointer(C,O,U,N,W,Q)}function b(C,O,U,N){x();let W=N.attributes,Q=U.getAttributes(),z=O.defaultAttributeValues;for(let ie in Q){let Y=Q[ie];if(Y.location>=0){let ne=W[ie];if(ne===void 0){if(ie==="instanceMatrix"&&C.instanceMatrix)ne=C.instanceMatrix;if(ie==="instanceColor"&&C.instanceColor)ne=C.instanceColor}if(ne!==void 0){let{normalized:Pe,itemSize:Ce}=ne,ee=t.get(ne);if(ee===void 0)continue;let{buffer:le,type:De,bytesPerElement:Oe}=ee,ke=De===e.INT||De===e.UNSIGNED_INT||ne.gpuType===kc;if(ne.isInterleavedBufferAttribute){let Ue=ne.data,pt=Ue.isInterleavedBuffer===!0?Ue.stride:Ue.itemSize,et=ne.offset;if(Ue.isInstancedInterleavedBuffer||Ue.isInstancedBufferAttribute){for(let Ze=0;Ze<Y.locationSize;Ze++)m(Y.location+Ze,Ue.meshPerAttribute);if(C.isInstancedMesh!==!0&&N._maxInstanceCount===void 0)N._maxInstanceCount=Ue.meshPerAttribute*Ue.count}else for(let Ze=0;Ze<Y.locationSize;Ze++)p(Y.location+Ze);e.bindBuffer(e.ARRAY_BUFFER,le);for(let Ze=0;Ze<Y.locationSize;Ze++)w(Y.location+Ze,Ce/Y.locationSize,De,Pe,pt*Oe,(et+Ce/Y.locationSize*Ze)*Oe,ke)}else{if(ne.isInstancedBufferAttribute){for(let Ue=0;Ue<Y.locationSize;Ue++)m(Y.location+Ue,ne.meshPerAttribute);if(C.isInstancedMesh!==!0&&N._maxInstanceCount===void 0)N._maxInstanceCount=ne.meshPerAttribute*ne.count}else for(let Ue=0;Ue<Y.locationSize;Ue++)p(Y.location+Ue);e.bindBuffer(e.ARRAY_BUFFER,le);for(let Ue=0;Ue<Y.locationSize;Ue++)w(Y.location+Ue,Ce/Y.locationSize,De,Pe,Ce*Oe,Ce/Y.locationSize*Ue*Oe,ke)}}else if(z!==void 0){let Pe=z[ie];if(Pe!==void 0)switch(Pe.length){case 2:e.vertexAttrib2fv(Y.location,Pe);break;case 3:e.vertexAttrib3fv(Y.location,Pe);break;case 4:e.vertexAttrib4fv(Y.location,Pe);break;default:e.vertexAttrib1fv(Y.location,Pe)}}}}v()}function T(){P();for(let C in i){let O=i[C];for(let U in O){let N=O[U];for(let W in N){let Q=N[W];for(let z in Q)h(Q[z].object),delete Q[z];delete N[W]}}delete i[C]}}function E(C){if(i[C.id]===void 0)return;let O=i[C.id];for(let U in O){let N=O[U];for(let W in N){let Q=N[W];for(let z in Q)h(Q[z].object),delete Q[z];delete N[W]}}delete i[C.id]}function g(C){for(let O in i){let U=i[O];for(let N in U){let W=U[N];if(W[C.id]===void 0)continue;let Q=W[C.id];for(let z in Q)h(Q[z].object),delete Q[z];delete W[C.id]}}}function y(C){for(let O in i){let U=i[O],N=C.isInstancedMesh===!0?C.id:0,W=U[N];if(W===void 0)continue;for(let Q in W){let z=W[Q];for(let ie in z)h(z[ie].object),delete z[ie];delete W[Q]}if(delete U[N],Object.keys(U).length===0)delete i[O]}}function P(){if(D(),a=!0,r===s)return;r=s,c(r.object)}function D(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:D,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfObject:y,releaseStatesOfProgram:g,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function Yx(e,t,n){let i;function s(l){i=l}function r(l,c){e.drawArrays(i,l,c),n.update(c,i,1)}function a(l,c,h){if(h===0)return;e.drawArraysInstanced(i,l,c,h),n.update(c,i,h)}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];n.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Zx(e,t,n,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let g=t.get("EXT_texture_filter_anisotropic");s=e.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(g){if(g!==pi&&i.convert(g)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function o(g){let y=g===Qn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));if(g!==di&&g!==fi&&!y&&i.convert(g)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function l(g){if(g==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";g="mediump"}if(g==="mediump"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);if(h!==c)ze("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h;let u=n.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.logarithmicDepthBuffer===!0&&u===!1;if(n.reversedDepthBuffer===!0&&u===!1)ze("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if(n.logarithmicDepthBuffer===!0&&u===!0)ze("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),_=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),w=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),T=e.getParameter(e.MAX_SAMPLES),E=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:_,maxTextureSize:x,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:v,maxVaryings:w,maxFragmentUniforms:b,maxSamples:T,samples:E}}function Kx(e){let t=this,n=null,i=0,s=!1,r=!1,a=new Kn,o=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,f){let{clippingPlanes:_,clipIntersection:x,clipShadows:p}=u,m=e.get(u);if(!s||_===null||_.length===0||r&&!p)if(r)h(null);else c();else{let v=r?0:i,w=v*4,b=m.clippingState||null;l.value=b,b=h(_,d,w,f);for(let T=0;T!==w;++T)b[T]=n[T];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){if(l.value!==n)l.value=n,l.needsUpdate=i>0;t.numPlanes=i,t.numIntersection=0}function h(u,d,f,_){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=l.value,_!==!0||p===null){let m=f+x*4,v=d.matrixWorldInverse;if(o.getNormalMatrix(v),p===null||p.length<m)p=new Float32Array(m);for(let w=0,b=f;w!==x;++w,b+=4)a.copy(u[w]).applyMatrix4(v,o),a.normal.toArray(p,b),p[b+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}var Wf=256,Jx=3,jx=20,up=256,dp=16,Qx=3,e1=new I,t1=new Re;class Wr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new lu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=0.1,i=100,s={}){let{size:r=256,position:a=e1}=s,o=this._renderer;this._setSize(r);let l=this._allocateTarget(),c=this._getSourceTarget(!0);if(t>0)c.texture.mipmapsAutoUpdate=!1;let{autoClear:h,autoClearColor:u,autoClearDepth:d,autoClearStencil:f}=o,_=e.background;if(o.autoClear=!0,o.autoClearColor=!0,o.autoClearDepth=!0,o.autoClearStencil=!0,_===null)e.background=o.getClearColor(t1);let x=new Ja(n,i,c);if(x.position.copy(a),x.update(o,e),o.autoClear=h,o.autoClearColor=u,o.autoClearDepth=d,o.autoClearStencil=f,e.background=_,t>0)c.texture.mipmapsAutoUpdate=!0,this._blur(l,t);return this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Wf,Oa(e))}_fromTexture(e,t){if(e.mapping===Ws||e.mapping===gs)this._setSize(e.image.length===0?Wf:e.image[0].width||e.image[0].image.width);else this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Nl(e,!1,!1),n=Math.log2(e)-Jx;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;if(n===null||n.width!==t||e&&n.depthBuffer===!1){if(n!==null)n.dispose();this._sourceTarget=Nl(t,!0,e)}return this._sourceTarget}_applyPMREM(e){if(this._ggxMaterial===null)this._ggxMaterial=n1(),this._integrationMaterial=i1();let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/dp);for(let r=0;r<=n;r++){let a=Wr.lodToRoughness(r,n);if(r>n-Qx)s.roughness.value=a,this._cubeMapGenerator.render(e,r,this._integrationMaterial);else{let o=a>0?Math.log2(t)+0.5*Math.log2(6/(up*Math.pow(a,4)))+0.5:0;i.roughness.value=a,i.lodBias.value=o,this._cubeMapGenerator.render(e,r,this._ggxMaterial)}}}_blur(e,t){if(this._blurMaterial===null)this._blurMaterial=s1();let n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(e,0,n),i.envMap.value=e.texture,this._cubeMapGenerator.render(s,0,n)}}function n1(){return Xr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${up}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function i1(){return Xr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:dp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function s1(){return Xr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jx}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function r1(e){let t=new WeakMap,n=new WeakMap,i=null;function s(d,f=!1){if(d===null||d===void 0)return null;if(f)return a(d);return r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ia||f===Pa)if(t.has(d)){let _=t.get(d).texture;return o(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let x=new Ul(_.height);return x.fromEquirectangularTexture(e,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,_=f===Ia||f===Pa,x=f===Ws||f===gs;if(_||x){let p=n.get(d),m=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m){if(i===null)i=new Wr(e);return p=_?i.fromEquirectangular(d,p):i.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,n.set(d,p),p.texture}else if(p!==void 0)return p.texture;else{let v=d.image;if(_&&v&&v.height>0||x&&v&&l(v)){if(i===null)i=new Wr(e);return p=_?i.fromEquirectangular(d):i.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,n.set(d,p),d.addEventListener("dispose",h),p.texture}else return null}}}return d}function o(d,f){if(f===Ia)d.mapping=Ws;else if(f===Pa)d.mapping=gs;return d}function l(d){let f=0,_=6;for(let x=0;x<_;x++)if(d[x]!==void 0)f++;return f===_}function c(d){let f=d.target;f.removeEventListener("dispose",c);let _=t.get(f);if(_!==void 0)t.delete(f),_.dispose()}function h(d){let f=d.target;f.removeEventListener("dispose",h);let _=n.get(f);if(_!==void 0)n.delete(f),_.dispose()}function u(){if(t=new WeakMap,n=new WeakMap,i!==null)i.dispose(),i=null}return{get:s,dispose:u}}function a1(e){let t={};function n(i){if(t[i]!==void 0)return t[i];let s=e.getExtension(i);return t[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);if(s===null)Jn("WebGLRenderer: "+i+" extension not supported.");return s}}}function o1(e,t,n,i){let s={},r=new WeakMap,a=new FinalizationRegistry((_)=>delete s[_]);function o(_){l(_.target)}function l(_){if(_.index!==null)t.remove(_.index);for(let p in _.attributes)t.remove(_.attributes[p]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let x=r.get(_);if(x)t.remove(x),r.delete(_);if(i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0)delete _._maxInstanceCount;n.memory.geometries--}function c(_,x){if(s[x.id]!==void 0)return x;return x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),n.memory.geometries++,x}function h(_){let x=_.attributes;for(let p in x)t.update(x[p],e.ARRAY_BUFFER)}function u(_){let x=_.index,p=_.attributes.position,m=0;if(p===void 0)return;let v=x!==null?x.count:p.count-1,b=new(p.count>=65535?Ga:Ha)(Math.ceil(v/3)*6,1),T=b.array;if(x!==null){let g=x.array;m=x.version;for(let y=0,P=0;y<v;y+=3){let D=g[y+0],C=g[y+1],O=g[y+2];T[P++]=D,T[P++]=C,T[P++]=C,T[P++]=O,T[P++]=O,T[P++]=D}}else{m=p.version;for(let g=0,y=0;g<v;g+=3){let P=g+0,D=g+1,C=g+2;T[y++]=P,T[y++]=D,T[y++]=D,T[y++]=C,T[y++]=C,T[y++]=P}}b.version=m;let E=r.get(_);if(E)t.remove(E);r.set(_,b)}function d(_){let x=r.get(_);if(x){let p=_.index;if(p!==null){if(x.version<p.version)u(_)}}else u(_);return r.get(_)}function f(){for(let _ in s){let x=s[_].deref();if(x!==void 0)l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function l1(e,t,n){let i;function s(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){e.drawElements(i,d,r,u*a),n.update(d,i,1)}function c(u,d,f){if(f===0)return;e.drawElementsInstanced(i,d,r,u*a,f),n.update(d,i,f)}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let x=0;for(let p=0;p<f;p++)x+=d[p];n.update(x,i,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function c1(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(n.calls++,a){case e.TRIANGLES:n.triangles+=o*(r/3);break;case e.LINES:n.lines+=o*(r/2);break;case e.LINE_STRIP:n.lines+=o*(r-1);break;case e.LINE_LOOP:n.lines+=o*r;break;case e.POINTS:n.points+=o*r;break;default:$e("WebGLInfo: Unknown draw mode:",a);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:s,update:i}}function h1(e,t,n){let i=new WeakMap,s=new mt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let P=function(){g.dispose(),i.delete(o),o.removeEventListener("dispose",P)};if(d!==void 0)d.texture.dispose();let f=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],w=0;if(f===!0)w=1;if(_===!0)w=2;if(x===!0)w=3;let b=o.attributes.position.count*w,T=1;if(b>t.maxTextureSize)T=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize;let E=new Float32Array(b*T*4*u),g=new cl(E,b,T,u);g.type=fi,g.needsUpdate=!0;let y=w*4;for(let D=0;D<u;D++){let C=p[D],O=m[D],U=v[D],N=b*T*4*D;for(let W=0;W<C.count;W++){let Q=W*y;if(f===!0)s.fromBufferAttribute(C,W),E[N+Q+0]=s.x,E[N+Q+1]=s.y,E[N+Q+2]=s.z,E[N+Q+3]=0;if(_===!0)s.fromBufferAttribute(O,W),E[N+Q+4]=s.x,E[N+Q+5]=s.y,E[N+Q+6]=s.z,E[N+Q+7]=0;if(x===!0)s.fromBufferAttribute(U,W),E[N+Q+8]=s.x,E[N+Q+9]=s.y,E[N+Q+10]=s.z,E[N+Q+11]=U.itemSize===4?s.w:1}}d={count:u,texture:g,size:new _e(b,T)},i.set(o,d),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(e,"morphTexture",a.morphTexture,n);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let _=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(e,"morphTargetBaseInfluence",_),l.getUniforms().setValue(e,"morphTargetInfluences",c)}l.getUniforms().setValue(e,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(e,"morphTargetsTextureSize",d.size)}return{update:r}}function u1(e,t,n,i,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h)t.update(d),r.set(d,h);if(c.isInstancedMesh){if(c.hasEventListener("dispose",l)===!1)c.addEventListener("dispose",l);if(r.get(c)!==h){if(n.update(c.instanceMatrix,e.ARRAY_BUFFER),c.instanceColor!==null)n.update(c.instanceColor,e.ARRAY_BUFFER);r.set(c,h)}}if(c.isSkinnedMesh){let f=c.skeleton;if(r.get(f)!==h)f.update(),r.set(f,h)}return d}function o(){r=new WeakMap}function l(c){let h=c.target;if(h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null)n.remove(h.instanceColor)}return{update:a,dispose:o}}var d1={[Nc]:"LINEAR_TONE_MAPPING",[Uc]:"REINHARD_TONE_MAPPING",[Fc]:"CINEON_TONE_MAPPING",[Oc]:"ACES_FILMIC_TONE_MAPPING",[zc]:"AGX_TONE_MAPPING",[Ca]:"NEUTRAL_TONE_MAPPING",[Bc]:"CUSTOM_TONE_MAPPING"};function f1(e,t,n,i,s,r){let a=new ei(t,n,{type:e,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Ot;h.setAttribute("position",new lt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new lt([0,2,0,0,2,0],2));let u=new qh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new st(h,u),f=new Vr(-1,1,1,-1,0,1),_=null,x=null,p=!1,m,v=null,w=[],b=!1,T=performance.now();this.setSize=function(E,g){if(a.setSize(E,g),o!==null)o.setSize(E,g);if(l!==null)l.setSize(E,g);for(let y=0;y<w.length;y++){let P=w[y];if(P.setSize)P.setSize(E,g)}},this.setEffects=function(E){w=E,b=w.length>0&&w[0].isRenderPass===!0;let{width:g,height:y}=a;if(w.length>0&&o===null)o=new ei(g,y,{type:Qn,depthBuffer:!1,stencilBuffer:!1}),l=new ei(g,y,{type:Qn,depthBuffer:!1,stencilBuffer:!1});let P=s===!0&&w.some((D)=>D.needsDepthTexture===!0);if(P!==(a.depthTexture!==null)){if(P===!0&&c===null){if(c=new ys(g,y),r===!0)c.format=Ki,c.type=Xs}a.dispose(),a.depthTexture=P?c:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P}for(let D=0;D<w.length;D++){let C=w[D];if(C.setSize)C.setSize(g,y);if(P&&C.needsDepthTexture===!0&&C.setDepthTexture)C.setDepthTexture(c)}},this.begin=function(E,g){if(p)return!1;if(E.toneMapping===Ei&&w.length===0)return!1;if(v=g,g!==null){let{width:y,height:P}=g;if(a.width!==y||a.height!==P)this.setSize(y,P)}if(b===!1)E.setRenderTarget(a);return m=E.toneMapping,E.toneMapping=Ei,!0},this.hasRenderPass=function(){return b},this.end=function(E){E.toneMapping=m,p=!0;let g=performance.now(),y=(g-T)/1000;T=g;let P=a,D=o;for(let C=0;C<w.length;C++){let O=w[C];if(O.enabled===!1)continue;if(O.render(E,D,P,y),O.needsSwap!==!1)P=D,D=D===o?l:o}if(_!==E.outputColorSpace||x!==E.toneMapping){if(_=E.outputColorSpace,x=E.toneMapping,u.defines={},ot.getTransfer(_)===Ut)u.defines.SRGB_TRANSFER="";let C=d1[x];if(C)u.defines[C]="";u.needsUpdate=!0}u.uniforms.tDiffuse.value=P.texture,E.setRenderTarget(v),E.render(d,f),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){if(a.dispose(),o!==null)o.dispose();if(l!==null)l.dispose();if(c!==null)c.dispose();h.dispose(),u.dispose()}}var fp=new tn,pp=new ys(1,1),mp=new gl(1),gp=new cl,_p=new Fh,xp=new pl,Xf=[],qf=[],$f=new Float32Array(16),Yf=new Float32Array(9),Zf=new Float32Array(4);function qr(e,t,n){let i=e[0];if(i<=0||i>0)return e;let s=t*n,r=Xf[s];if(r===void 0)r=new Float32Array(s),Xf[s]=r;if(t!==0){i.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=n,e[a].toArray(r,o)}return r}function ln(e,t){if(e.length!==t.length)return!1;for(let n=0,i=e.length;n<i;n++)if(e[n]!==t[n])return!1;return!0}function cn(e,t){for(let n=0,i=t.length;n<i;n++)e[n]=t[n]}function Fl(e,t){let n=qf[t];if(n===void 0)n=new Int32Array(t),qf[t]=n;for(let i=0;i!==t;++i)n[i]=e.allocateTextureUnit();return n}function p1(e,t){let n=this.cache;if(n[0]===t)return;e.uniform1f(this.addr,t),n[0]=t}function m1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(ln(n,t))return;e.uniform2fv(this.addr,t),cn(n,t)}}function g1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else if(t.r!==void 0){if(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b}else{if(ln(n,t))return;e.uniform3fv(this.addr,t),cn(n,t)}}function _1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(ln(n,t))return;e.uniform4fv(this.addr,t),cn(n,t)}}function x1(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(ln(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),cn(n,t)}else{if(ln(n,i))return;Zf.set(i),e.uniformMatrix2fv(this.addr,!1,Zf),cn(n,i)}}function y1(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(ln(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),cn(n,t)}else{if(ln(n,i))return;Yf.set(i),e.uniformMatrix3fv(this.addr,!1,Yf),cn(n,i)}}function v1(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(ln(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),cn(n,t)}else{if(ln(n,i))return;$f.set(i),e.uniformMatrix4fv(this.addr,!1,$f),cn(n,i)}}function M1(e,t){let n=this.cache;if(t=Number(t),n[0]===t)return;e.uniform1i(this.addr,t),n[0]=t}function S1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(ln(n,t))return;e.uniform2iv(this.addr,t),cn(n,t)}}function b1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else{if(ln(n,t))return;e.uniform3iv(this.addr,t),cn(n,t)}}function w1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(ln(n,t))return;e.uniform4iv(this.addr,t),cn(n,t)}}function E1(e,t){let n=this.cache;if(n[0]===t)return;e.uniform1ui(this.addr,t),n[0]=t}function T1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(ln(n,t))return;e.uniform2uiv(this.addr,t),cn(n,t)}}function A1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else{if(ln(n,t))return;e.uniform3uiv(this.addr,t),cn(n,t)}}function R1(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(ln(n,t))return;e.uniform4uiv(this.addr,t),cn(n,t)}}function Ol(e){if(e.version===0)e.compareFunction=Rh,e.needsUpdate=!0;return e}function C1(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;let r;if(this.type===e.SAMPLER_2D_SHADOW)r=Ol(pp);else r=fp;n.setTexture2D(t||r,s)}function I1(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;n.setTexture3D(t||_p,s)}function P1(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;let r;if(this.type===e.SAMPLER_CUBE_SHADOW)r=Ol(mp);else r=xp;n.setTextureCube(t||r,s)}function L1(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;n.setTexture2DArray(t||gp,s)}function D1(e){switch(e){case 5126:return p1;case 35664:return m1;case 35665:return g1;case 35666:return _1;case 35674:return x1;case 35675:return y1;case 35676:return v1;case 5124:case 35670:return M1;case 35667:case 35671:return S1;case 35668:case 35672:return b1;case 35669:case 35673:return w1;case 5125:return E1;case 36294:return T1;case 36295:return A1;case 36296:return R1;case 35678:case 36198:case 36298:case 36306:case 35682:return C1;case 35679:case 36299:case 36307:return I1;case 35680:case 36300:case 36308:case 36293:return P1;case 36289:case 36303:case 36311:case 36292:return L1}}function N1(e,t){e.uniform1fv(this.addr,t)}function U1(e,t){let n=qr(t,this.size,2);e.uniform2fv(this.addr,n)}function F1(e,t){let n=qr(t,this.size,3);e.uniform3fv(this.addr,n)}function O1(e,t){let n=qr(t,this.size,4);e.uniform4fv(this.addr,n)}function B1(e,t){let n=qr(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function z1(e,t){let n=qr(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function k1(e,t){let n=qr(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function H1(e,t){e.uniform1iv(this.addr,t)}function G1(e,t){e.uniform2iv(this.addr,t)}function V1(e,t){e.uniform3iv(this.addr,t)}function W1(e,t){e.uniform4iv(this.addr,t)}function X1(e,t){e.uniform1uiv(this.addr,t)}function q1(e,t){e.uniform2uiv(this.addr,t)}function $1(e,t){e.uniform3uiv(this.addr,t)}function Y1(e,t){e.uniform4uiv(this.addr,t)}function Z1(e,t,n){let i=this.cache,s=t.length,r=Fl(n,s);if(!ln(i,r))e.uniform1iv(this.addr,r),cn(i,r);let a;if(this.type===e.SAMPLER_2D_SHADOW)a=Ol(pp);else a=fp;for(let o=0;o!==s;++o)n.setTexture2D(t[o]||a,r[o])}function K1(e,t,n){let i=this.cache,s=t.length,r=Fl(n,s);if(!ln(i,r))e.uniform1iv(this.addr,r),cn(i,r);for(let a=0;a!==s;++a)n.setTexture3D(t[a]||_p,r[a])}function J1(e,t,n){let i=this.cache,s=t.length,r=Fl(n,s);if(!ln(i,r))e.uniform1iv(this.addr,r),cn(i,r);let a;if(this.type===e.SAMPLER_CUBE_SHADOW)a=Ol(mp);else a=xp;for(let o=0;o!==s;++o)n.setTextureCube(t[o]||a,r[o])}function j1(e,t,n){let i=this.cache,s=t.length,r=Fl(n,s);if(!ln(i,r))e.uniform1iv(this.addr,r),cn(i,r);for(let a=0;a!==s;++a)n.setTexture2DArray(t[a]||gp,r[a])}function Q1(e){switch(e){case 5126:return N1;case 35664:return U1;case 35665:return F1;case 35666:return O1;case 35674:return B1;case 35675:return z1;case 35676:return k1;case 5124:case 35670:return H1;case 35667:case 35671:return G1;case 35668:case 35672:return V1;case 35669:case 35673:return W1;case 5125:return X1;case 36294:return q1;case 36295:return $1;case 36296:return Y1;case 35678:case 36198:case 36298:case 36306:case 35682:return Z1;case 35679:case 36299:case 36307:return K1;case 35680:case 36300:case 36308:case 36293:return J1;case 36289:case 36303:case 36311:case 36292:return j1}}class yp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=D1(t.type)}}class vp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Q1(t.type)}}class Mp{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let s=0,r=i.length;s!==r;++s){let a=i[s];a.setValue(e,t[a.id],n)}}}var ru=/(\w+)(\])?(\[|\.)?/g;function Kf(e,t){e.seq.push(t),e.map[t.id]=t}function ey(e,t,n){let i=e.name,s=i.length;ru.lastIndex=0;while(!0){let r=ru.exec(i),a=ru.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l)o=o|0;if(c===void 0||c==="["&&a+2===s){Kf(n,c===void 0?new yp(o,e,t):new vp(o,e,t));break}else{let u=n.map[o];if(u===void 0)u=new Mp(o),Kf(n,u);n=u}}}class to{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let a=e.getActiveUniform(t,r),o=e.getUniformLocation(t,a.name);ey(a,o,this)}let i=[],s=[];for(let r of this.seq)if(r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW)i.push(r);else s.push(r);if(i.length>0)this.seq=i.concat(s)}setValue(e,t,n,i){let s=this.map[t];if(s!==void 0)s.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];if(i!==void 0)this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,r=t.length;s!==r;++s){let a=t[s],o=n[a.id];if(o.needsUpdate!==!1)a.setValue(e,o.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,s=e.length;i!==s;++i){let r=e[i];if(r.id in t)n.push(r)}return n}}function Jf(e,t,n){let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),i}var ty=37297,ny=0;function iy(e,t){let n=e.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,n.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${n[a]}`)}return i.join(`
`)}var jf=new Ke;function sy(e){ot._getMatrix(jf,ot.workingColorSpace,e);let t=`mat3( ${jf.elements.map((n)=>n.toFixed(4))} )`;switch(ot.getTransfer(e)){case Eh:return[t,"LinearTransferOETF"];case Ut:return[t,"sRGBTransferOETF"];default:return ze("WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function Qf(e,t,n){let i=e.getShaderParameter(t,e.COMPILE_STATUS),r=(e.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return n.toUpperCase()+`

`+r+`

`+iy(e.getShaderSource(t),o)}else return r}function ry(e,t){let n=sy(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ay={[Nc]:"Linear",[Uc]:"Reinhard",[Fc]:"Cineon",[Oc]:"ACESFilmic",[zc]:"AgX",[Ca]:"Neutral",[Bc]:"Custom"};function oy(e,t){let n=ay[t];if(n===void 0)return ze("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+e+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Dl=new I;function ly(){ot.getLuminanceCoefficients(Dl);let e=Dl.x.toFixed(4),t=Dl.y.toFixed(4),n=Dl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${t}, ${n} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function cy(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(eo).join(`
`)}function hy(e){let t=[];for(let n in e){let i=e[n];if(i===!1)continue;t.push("#define "+n+" "+i)}return t.join(`
`)}function uy(e,t){let n={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=e.getActiveAttrib(t,s),a=r.name,o=1;if(r.type===e.FLOAT_MAT2)o=2;if(r.type===e.FLOAT_MAT3)o=3;if(r.type===e.FLOAT_MAT4)o=4;n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function eo(e){return e!==""}function ep(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function tp(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var dy=/^[ \t]*#include +<([\w\d./]+)>/gm;function ou(e){return e.replace(dy,fy)}function fy(e,t){let n=rt[t];if(n===void 0)throw Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ou(n)}var py=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function np(e){return e.replace(py,my)}function my(e,t,n,i){let s="";for(let r=parseInt(t);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ip(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;if(e.precision==="highp")t+=`
#define HIGH_PRECISION`;else if(e.precision==="mediump")t+=`
#define MEDIUM_PRECISION`;else if(e.precision==="lowp")t+=`
#define LOW_PRECISION`;return t}var gy={[Aa]:"SHADOWMAP_TYPE_PCF",[Cr]:"SHADOWMAP_TYPE_VSM"};function _y(e){return gy[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var xy={[gs]:"ENVMAP_MODE_REFRACTION"};function yy(e){if(e.envMap===!1)return"ENVMAP_MODE_REFLECTION";return xy[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}var vy={[uf]:"ENVMAP_BLENDING_MULTIPLY",[df]:"ENVMAP_BLENDING_MIX",[ff]:"ENVMAP_BLENDING_ADD"};function My(e){if(e.envMap===!1)return"ENVMAP_BLENDING_NONE";return vy[e.combine]||"ENVMAP_BLENDING_NONE"}function Sy(e,t,n,i){let s=e.getContext(),r=n.defines,a=n.vertexShader,o=n.fragmentShader,l=_y(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=yy(n),u=My(n),d=cy(n),f=hy(r),_=s.createProgram(),x,p,m=n.glslVersion?"#version "+n.glslVersion+`
`:"";if(n.isRawShaderMaterial){if(x=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f].filter(eo).join(`
`),x.length>0)x+=`
`;if(p=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f].filter(eo).join(`
`),p.length>0)p+=`
`}else x=[ip(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(eo).join(`
`),p=[ip(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==Ei?"#define TONE_MAPPING":"",n.toneMapping!==Ei?rt.tonemapping_pars_fragment:"",n.toneMapping!==Ei?oy("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",rt.colorspace_pars_fragment,ry("linearToOutputTexel",n.outputColorSpace),ly(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(eo).join(`
`);if(a=ou(a),a=ep(a,n),a=tp(a,n),o=ou(o),o=ep(o,n),o=tp(o,n),a=np(a),o=np(o),n.isRawShaderMaterial!==!0)m=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",n.glslVersion===Ch?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===Ch?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p;let v=m+x+a,w=m+p+o,b=Jf(s,s.VERTEX_SHADER,v),T=Jf(s,s.FRAGMENT_SHADER,w);if(s.attachShader(_,b),s.attachShader(_,T),n.index0AttributeName!==void 0)s.bindAttribLocation(_,0,n.index0AttributeName);else if(n.hasPositionAttribute===!0)s.bindAttribLocation(_,0,"position");s.linkProgram(_);function E(D){if(e.debug.checkShaderErrors){let C=s.getProgramInfoLog(_)||"",O=s.getShaderInfoLog(b)||"",U=s.getShaderInfoLog(T)||"",N=C.trim(),W=O.trim(),Q=U.trim(),z=!0,ie=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(z=!1,typeof e.debug.onShaderError==="function")e.debug.onShaderError(s,_,b,T);else{let Y=Qf(s,b,"vertex"),ne=Qf(s,T,"fragment");$e("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+N+`
`+Y+`
`+ne)}else if(N!=="")ze("WebGLProgram: Program Info Log:",N);else if(W===""||Q==="")ie=!1;if(ie)D.diagnostics={runnable:z,programLog:N,vertexShader:{log:W,prefix:x},fragmentShader:{log:Q,prefix:p}}}s.deleteShader(b),s.deleteShader(T),g=new to(s,_),y=uy(s,_)}let g;this.getUniforms=function(){if(g===void 0)E(this);return g};let y;this.getAttributes=function(){if(y===void 0)E(this);return y};let P=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(P===!1)P=s.getProgramParameter(_,ty);return P},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ny++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=b,this.fragmentShader=T,this}var by=0;class Sp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);if(i.has(t)===!1)i.add(t),t.usedTimes++;if(i.has(n)===!1)i.add(n),n.usedTimes++;return this}remove(e){let t=this.materialCache.get(e);for(let n of t)if(n.usedTimes--,n.usedTimes===0)this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);if(n===void 0)n=new Set,t.set(e,n);return n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);if(n===void 0)n=new bp(e),t.set(e,n);return n}}class bp{constructor(e){this.id=by++,this.code=e,this.usedTimes=0}}function wy(e){return e===$s||e===rl||e===al}function Ey(e,t,n,i,s,r){let a=new za,o=new Sp,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(g){if(l.add(g),g===0)return"uv";return`uv${g}`}function _(g,y,P,D,C,O){let U=D.fog,N=C.geometry,W=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?D.environment:null,Q=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,z=t.get(g.envMap||W,Q),ie=d[g.type],Y=i.precision;if(g.precision!==null){if(Y=i.getMaxPrecision(g.precision),Y!==g.precision)ze("WebGLProgram.getParameters:",g.precision,"not supported, using",Y,"instead.")}let ne=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Pe=ne!==void 0?ne.length:0,Ce=0;if(N.morphAttributes.position!==void 0)Ce=1;if(N.morphAttributes.normal!==void 0)Ce=2;if(N.morphAttributes.color!==void 0)Ce=3;let ee,le,De,Oe;if(ie){let ye=Pi[ie];ee=ye.vertexShader,le=ye.fragmentShader}else{ee=g.vertexShader,le=g.fragmentShader;let ye=o.getVertexShaderStage(g),it=o.getFragmentShaderStage(g);o.update(g,ye,it),De=ye.id,Oe=it.id}let ke=e.getRenderTarget(),Ue=e.state.buffers.depth.getReversed(),pt=C.isInstancedMesh===!0,et=C.isBatchedMesh===!0,Ze=!!g.map,Dt=!!g.matcap,ht=!!z,kt=ht&&z.isPMREMTexture===!0,$t=!!g.aoMap,on=!!g.lightMap,Un=!!g.bumpMap&&g.wireframe===!1,Nt=!!g.normalMap,nn=!!g.displacementMap,dn=!!g.emissiveMap,fn=!!g.metalnessMap,Mn=!!g.roughnessMap,B=g.anisotropy>0,jt=g.clearcoat>0,Mt=g.diffuseRoughness>0,Yt=g.dispersion>0,se=g.retroreflectivity>0,yt=g.iridescence>0,We=g.sheen>0,Ye=g.transmission>0,pn=B&&!!g.anisotropyMap,A=jt&&!!g.clearcoatMap,M=jt&&!!g.clearcoatNormalMap,G=jt&&!!g.clearcoatRoughnessMap,ae=Mt&&!!g.diffuseRoughnessMap,te=yt&&!!g.iridescenceMap,oe=yt&&!!g.iridescenceThicknessMap,me=We&&!!g.sheenColorMap,Z=We&&!!g.sheenRoughnessMap,j=!!g.specularMap,he=!!g.specularColorMap,Ie=!!g.specularIntensityMap,L=Ye&&!!g.transmissionMap,K=Ye&&!!g.thicknessMap,re=!!g.gradientMap,ue=!!g.alphaMap,Me=g.alphaTest>0,ve=!!g.alphaHash,Se=!!g.extensions,fe=Ei;if(g.toneMapped){if(ke===null||ke.isXRRenderTarget===!0)fe=e.toneMapping}let je=kt?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Fe={shaderID:ie,shaderType:g.type,shaderName:g.name,vertexShader:ee,fragmentShader:le,defines:g.defines,customVertexShaderID:De,customFragmentShaderID:Oe,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:Y,batching:et,batchingColor:et&&C._colorsTexture!==null,instancing:pt,instancingColor:pt&&C.instanceColor!==null,instancingMorph:pt&&C.morphTexture!==null,outputColorSpace:ke===null?e.outputColorSpace:ke.isXRRenderTarget===!0?ke.texture.colorSpace:ot.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Ze,matcap:Dt,envMap:ht,envMapMode:ht&&z.mapping,envMapPMREM:kt,envMapMaxLod:kt?je.length-1:null,envMapSize:kt?je[0].width:null,aoMap:$t,lightMap:on,bumpMap:Un,normalMap:Nt,displacementMap:nn,emissiveMap:dn,normalMapObjectSpace:Nt&&g.normalMapType===Mf,normalMapTangentSpace:Nt&&g.normalMapType===wh,packedNormalMap:Nt&&g.normalMapType===wh&&wy(g.normalMap.format),metalnessMap:fn,roughnessMap:Mn,anisotropy:B,anisotropyMap:pn,clearcoat:jt,clearcoatMap:A,clearcoatNormalMap:M,clearcoatRoughnessMap:G,diffuseRoughness:Mt,diffuseRoughnessMap:ae,dispersion:Yt,retroreflection:se,iridescence:yt,iridescenceMap:te,iridescenceThicknessMap:oe,sheen:We,sheenColorMap:me,sheenRoughnessMap:Z,specularMap:j,specularColorMap:he,specularIntensityMap:Ie,transmission:Ye,transmissionMap:L,thicknessMap:K,gradientMap:re,opaque:g.transparent===!1&&g.blending===Ra&&g.alphaToCoverage===!1,alphaMap:ue,alphaTest:Me,alphaHash:ve,combine:g.combine,mapUv:Ze&&f(g.map.channel),aoMapUv:$t&&f(g.aoMap.channel),lightMapUv:on&&f(g.lightMap.channel),bumpMapUv:Un&&f(g.bumpMap.channel),normalMapUv:Nt&&f(g.normalMap.channel),displacementMapUv:nn&&f(g.displacementMap.channel),emissiveMapUv:dn&&f(g.emissiveMap.channel),metalnessMapUv:fn&&f(g.metalnessMap.channel),roughnessMapUv:Mn&&f(g.roughnessMap.channel),anisotropyMapUv:pn&&f(g.anisotropyMap.channel),clearcoatMapUv:A&&f(g.clearcoatMap.channel),clearcoatNormalMapUv:M&&f(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ae&&f(g.diffuseRoughnessMap.channel),iridescenceMapUv:te&&f(g.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&f(g.iridescenceThicknessMap.channel),sheenColorMapUv:me&&f(g.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(g.sheenRoughnessMap.channel),specularMapUv:j&&f(g.specularMap.channel),specularColorMapUv:he&&f(g.specularColorMap.channel),specularIntensityMapUv:Ie&&f(g.specularIntensityMap.channel),transmissionMapUv:L&&f(g.transmissionMap.channel),thicknessMapUv:K&&f(g.thicknessMap.channel),alphaMapUv:ue&&f(g.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Nt||B),vertexNormals:!!N.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!N.attributes.uv&&(Ze||ue),fog:!!U,useFog:g.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||N.attributes.normal===void 0&&Nt===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ue,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Pe,morphTextureStride:Ce,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter((ye)=>ye.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:e.shadowMap.enabled&&P.length>0,shadowMapType:e.shadowMap.type,toneMapping:fe,decodeVideoTexture:Ze&&g.map.isVideoTexture===!0&&ot.getTransfer(g.map.colorSpace)===Ut,decodeVideoTextureEmissive:dn&&g.emissiveMap.isVideoTexture===!0&&ot.getTransfer(g.emissiveMap.colorSpace)===Ut,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===xt,flipSided:g.side===En,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Se&&g.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Se&&g.extensions.multiDraw===!0||et)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Fe.vertexUv1s=l.has(1),Fe.vertexUv2s=l.has(2),Fe.vertexUv3s=l.has(3),l.clear(),Fe}function x(g){let y=[];if(g.shaderID)y.push(g.shaderID);else y.push(g.customVertexShaderID),y.push(g.customFragmentShaderID);if(g.defines!==void 0)for(let P in g.defines)y.push(P),y.push(g.defines[P]);if(g.isRawShaderMaterial===!1)p(y,g),m(y,g);return y.push(g.customProgramCacheKey),y.join()}function p(g,y){g.push(y.precision),g.push(y.outputColorSpace),g.push(y.envMapMode),g.push(y.envMapPMREM),g.push(y.envMapMaxLod),g.push(y.envMapSize),g.push(y.mapUv),g.push(y.alphaMapUv),g.push(y.lightMapUv),g.push(y.aoMapUv),g.push(y.bumpMapUv),g.push(y.normalMapUv),g.push(y.displacementMapUv),g.push(y.emissiveMapUv),g.push(y.metalnessMapUv),g.push(y.roughnessMapUv),g.push(y.anisotropyMapUv),g.push(y.clearcoatMapUv),g.push(y.clearcoatNormalMapUv),g.push(y.clearcoatRoughnessMapUv),g.push(y.diffuseRoughnessMapUv),g.push(y.iridescenceMapUv),g.push(y.iridescenceThicknessMapUv),g.push(y.sheenColorMapUv),g.push(y.sheenRoughnessMapUv),g.push(y.specularMapUv),g.push(y.specularColorMapUv),g.push(y.specularIntensityMapUv),g.push(y.transmissionMapUv),g.push(y.thicknessMapUv),g.push(y.combine),g.push(y.fogExp2),g.push(y.sizeAttenuation),g.push(y.morphTargetsCount),g.push(y.numSunLights),g.push(y.numDirLights),g.push(y.numPointLights),g.push(y.numSpotLights),g.push(y.numSpotLightMaps),g.push(y.numHemiLights),g.push(y.numRectAreaLights),g.push(y.numSunLightShadows),g.push(y.numDirLightShadows),g.push(y.numPointLightShadows),g.push(y.numSpotLightShadows),g.push(y.numSpotLightShadowsWithMaps),g.push(y.numLightProbeGrids),g.push(y.shadowMapType),g.push(y.toneMapping),g.push(y.numClippingPlanes),g.push(y.numClipIntersection),g.push(y.depthPacking)}function m(g,y){if(a.disableAll(),y.instancing)a.enable(0);if(y.instancingColor)a.enable(1);if(y.instancingMorph)a.enable(2);if(y.matcap)a.enable(3);if(y.envMap)a.enable(4);if(y.normalMapObjectSpace)a.enable(5);if(y.normalMapTangentSpace)a.enable(6);if(y.clearcoat)a.enable(7);if(y.iridescence)a.enable(8);if(y.alphaTest)a.enable(9);if(y.vertexColors)a.enable(10);if(y.vertexAlphas)a.enable(11);if(y.vertexUv1s)a.enable(12);if(y.vertexUv2s)a.enable(13);if(y.vertexUv3s)a.enable(14);if(y.vertexTangents)a.enable(15);if(y.anisotropy)a.enable(16);if(y.alphaHash)a.enable(17);if(y.batching)a.enable(18);if(y.dispersion)a.enable(19);if(y.retroreflection)a.enable(24);if(y.diffuseRoughness)a.enable(25);if(y.batchingColor)a.enable(20);if(y.gradientMap)a.enable(21);if(y.packedNormalMap)a.enable(22);if(y.vertexNormals)a.enable(23);if(g.push(a.mask),a.disableAll(),y.fog)a.enable(0);if(y.useFog)a.enable(1);if(y.flatShading)a.enable(2);if(y.logarithmicDepthBuffer)a.enable(3);if(y.reversedDepthBuffer)a.enable(4);if(y.skinning)a.enable(5);if(y.morphTargets)a.enable(6);if(y.morphNormals)a.enable(7);if(y.morphColors)a.enable(8);if(y.premultipliedAlpha)a.enable(9);if(y.shadowMapEnabled)a.enable(10);if(y.doubleSided)a.enable(11);if(y.flipSided)a.enable(12);if(y.useDepthPacking)a.enable(13);if(y.dithering)a.enable(14);if(y.transmission)a.enable(15);if(y.sheen)a.enable(16);if(y.opaque)a.enable(17);if(y.pointsUvs)a.enable(18);if(y.decodeVideoTexture)a.enable(19);if(y.decodeVideoTextureEmissive)a.enable(20);if(y.alphaToCoverage)a.enable(21);if(y.numLightProbeGrids>0)a.enable(22);if(y.hasPositionAttribute)a.enable(23);g.push(a.mask)}function v(g){let y=d[g.type],P;if(y){let D=Pi[y];P=Lf.clone(D.uniforms)}else P=g.uniforms;return P}function w(g,y){let P=h.get(y);if(P!==void 0)++P.usedTimes;else P=new Sy(e,y,g,s),c.push(P),h.set(y,P);return P}function b(g){if(--g.usedTimes===0){let y=c.indexOf(g);c[y]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function T(g){o.remove(g)}function E(){o.dispose()}return{getParameters:_,getProgramCacheKey:x,getUniforms:v,acquireProgram:w,releaseProgram:b,releaseShaderCache:T,programs:c,dispose:E}}function Ty(){let e=new WeakMap;function t(a){return e.has(a)}function n(a){let o=e.get(a);if(o===void 0)o={},e.set(a,o);return o}function i(a){e.delete(a)}function s(a,o,l){e.get(a)[o]=l}function r(){e=new WeakMap}return{has:t,get:n,remove:i,update:s,dispose:r}}function Ay(e,t){if(e.groupOrder!==t.groupOrder)return e.groupOrder-t.groupOrder;else if(e.renderOrder!==t.renderOrder)return e.renderOrder-t.renderOrder;else if(e.material.id!==t.material.id)return e.material.id-t.material.id;else if(e.materialVariant!==t.materialVariant)return e.materialVariant-t.materialVariant;else if(e.z!==t.z)return e.z-t.z;else return e.id-t.id}function sp(e,t){if(e.groupOrder!==t.groupOrder)return e.groupOrder-t.groupOrder;else if(e.renderOrder!==t.renderOrder)return e.renderOrder-t.renderOrder;else if(e.z!==t.z)return t.z-e.z;else return e.id-t.id}function rp(){let e=[],t=0,n=[],i=[],s=[];function r(){t=0,n.length=0,i.length=0,s.length=0}function a(d){let f=0;if(d.isInstancedMesh)f+=2;if(d.isSkinnedMesh)f+=1;return f}function o(d,f,_,x,p,m){let v=e[t];if(v===void 0)v={id:d.id,object:d,geometry:f,material:_,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:p,group:m},e[t]=v;else v.id=d.id,v.object=d,v.geometry=f,v.material=_,v.materialVariant=a(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=p,v.group=m;return t++,v}function l(d,f,_,x,p,m,v){if(v.reversedDepth===!0)p=-p;let w=o(d,f,_,x,p,m);if(_.transmission>0)i.push(w);else if(_.transparent===!0)s.push(w);else n.push(w)}function c(d,f,_,x,p,m){let v=o(d,f,_,x,p,m);if(_.transmission>0)i.unshift(v);else if(_.transparent===!0)s.unshift(v);else n.unshift(v)}function h(d,f){if(n.length>1)n.sort(d||Ay);if(i.length>1)i.sort(f||sp);if(s.length>1)s.sort(f||sp)}function u(){for(let d=t,f=e.length;d<f;d++){let _=e[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Ry(){let e=new WeakMap;function t(i,s){let r=e.get(i),a;if(r===void 0)a=new rp,e.set(i,[a]);else if(s>=r.length)a=new rp,r.push(a);else a=r[s];return a}function n(){e=new WeakMap}return{get:t,dispose:n}}function Cy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"SunLight":case"DirectionalLight":n={direction:new I,color:new Re};break;case"SpotLight":n={position:new I,direction:new I,color:new Re,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new I,color:new Re,distance:0,decay:0};break;case"HemisphereLight":n={direction:new I,skyColor:new Re,groundColor:new Re};break;case"RectAreaLight":n={color:new Re,position:new I,halfWidth:new I,halfHeight:new I};break}return e[t.id]=n,n}}}function Iy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e,shadowCameraNear:1,shadowCameraFar:1000};break}return e[t.id]=n,n}}}var Py=0;function Ly(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function Dy(e){let t=new Cy,n=Iy(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new I,r=new Ae,a=new Ae;function o(c){let h=0,u=0,d=0,f=0,_=0,x=0,p=0,m=0,v=0,w=0,b=0,T=0,E=0,g=0,y=0,P=0;c.sort(Ly);for(let C=0,O=c.length;C<O;C++){let U=c[C],N=U.color,W=U.intensity,Q=U.distance,z=null;if(U.shadow&&U.shadow.map)if(U.shadow.map.texture.format===$s)z=U.shadow.map.texture;else z=U.shadow.map.depthTexture||U.shadow.map.texture;if(U.isAmbientLight)h+=N.r*W,u+=N.g*W,d+=N.b*W;else if(U.isSunLight){let ie=t.get(U);if(ie.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let Y=U.shadow,ne=n.get(U);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),i.sunShadow[_]=ne,i.sunShadowMap[_]=z;let Pe=Y.getViewportCount();for(let Ce=0;Ce<Pe;Ce++)i.sunShadowMatrix[x+Ce]=Y.getMatrix(Ce),i.sunShadowCascade[x+Ce]=Y._cascadeData[Ce];x+=Pe,_++}i.sun[f]=ie,f++}else if(U.isDirectionalLight){let ie=t.get(U);if(ie.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let Y=U.shadow,ne=n.get(U);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,i.directionalShadow[p]=ne,i.directionalShadowMap[p]=z,i.directionalShadowMatrix[p]=U.shadow.matrix,T++}i.directional[p]=ie,p++}else if(U.isSpotLight){let ie=t.get(U);ie.position.setFromMatrixPosition(U.matrixWorld),ie.color.copy(N).multiplyScalar(W),ie.distance=Q,ie.coneCos=Math.cos(U.angle),ie.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),ie.decay=U.decay,i.spot[v]=ie;let Y=U.shadow;if(U.map){if(i.spotLightMap[y]=U.map,y++,Y.updateMatrices(U),U.castShadow)P++}if(i.spotLightMatrix[v]=Y.matrix,U.castShadow){let ne=n.get(U);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,i.spotShadow[v]=ne,i.spotShadowMap[v]=z,g++}v++}else if(U.isRectAreaLight){let ie=t.get(U);ie.color.copy(N).multiplyScalar(W),ie.halfWidth.set(U.width*0.5,0,0),ie.halfHeight.set(0,U.height*0.5,0),i.rectArea[w]=ie,w++}else if(U.isPointLight){let ie=t.get(U);if(ie.color.copy(U.color).multiplyScalar(U.intensity),ie.distance=U.distance,ie.decay=U.decay,U.castShadow){let Y=U.shadow,ne=n.get(U);ne.shadowIntensity=Y.intensity,ne.shadowBias=Y.bias,ne.shadowNormalBias=Y.normalBias,ne.shadowRadius=Y.radius,ne.shadowMapSize=Y.mapSize,ne.shadowCameraNear=Y.camera.near,ne.shadowCameraFar=Y.camera.far,i.pointShadow[m]=ne,i.pointShadowMap[m]=z,i.pointShadowMatrix[m]=U.shadow.matrix,E++}i.point[m]=ie,m++}else if(U.isHemisphereLight){let ie=t.get(U);ie.skyColor.copy(U.color).multiplyScalar(W),ie.groundColor.copy(U.groundColor).multiplyScalar(W),i.hemi[b]=ie,b++}}if(w>0)if(e.has("OES_texture_float_linear")===!0)i.rectAreaLTC1=we.LTC_FLOAT_1,i.rectAreaLTC2=we.LTC_FLOAT_2;else i.rectAreaLTC1=we.LTC_HALF_1,i.rectAreaLTC2=we.LTC_HALF_2;i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let D=i.hash;if(D.sunLength!==f||D.directionalLength!==p||D.pointLength!==m||D.spotLength!==v||D.rectAreaLength!==w||D.hemiLength!==b||D.numSunShadows!==_||D.numDirectionalShadows!==T||D.numPointShadows!==E||D.numSpotShadows!==g||D.numSpotMaps!==y)i.sun.length=f,i.directional.length=p,i.spot.length=v,i.rectArea.length=w,i.point.length=m,i.hemi.length=b,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=g,i.spotShadowMap.length=g,i.spotLightMatrix.length=g+y-P,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=P,D.sunLength=f,D.directionalLength=p,D.pointLength=m,D.spotLength=v,D.rectAreaLength=w,D.hemiLength=b,D.numSunShadows=_,D.numDirectionalShadows=T,D.numPointShadows=E,D.numSpotShadows=g,D.numSpotMaps=y,i.version=Py++}function l(c,h){let u=0,d=0,f=0,_=0,x=0,p=0,m=h.matrixWorldInverse;for(let v=0,w=c.length;v<w;v++){let b=c[v];if(b.isSunLight){let T=i.sun[u];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(m),u++}else if(b.isDirectionalLight){let T=i.directional[d];T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),d++}else if(b.isSpotLight){let T=i.spot[_];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),_++}else if(b.isRectAreaLight){let T=i.rectArea[x];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),T.halfWidth.set(b.width*0.5,0,0),T.halfHeight.set(0,b.height*0.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(m),f++}else if(b.isHemisphereLight){let T=i.hemi[p];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(m),p++}}}return{setup:o,setupView:l,state:i}}function ap(e){let t=new Dy(e),n=[],i=[],s=[];function r(u){h.camera=u,n.length=0,i.length=0,s.length=0}function a(u){if(u.isLightProbeGrid)s.push(u);else n.push(u)}function o(u){i.push(u)}function l(){t.setup(n),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(n,u)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Ny(e){let t=new WeakMap;function n(s,r=0){let a=t.get(s),o;if(a===void 0)o=new ap(e),t.set(s,[o]);else if(r>=a.length)o=new ap(e),a.push(o);else o=a[r];return o}function i(){t=new WeakMap}return{get:n,dispose:i}}var Uy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Fy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Oy=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],By=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],op=new Ae,Qa=new I,au=new I;function zy(e,t,n){let i=new Gs,s=new _e,r=new _e,a=new mt,o=new er,l=new $h,c={},h=n.maxTextureSize,u={[wi]:En,[En]:wi,[xt]:xt},d=new gi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _e},radius:{value:4}},vertexShader:Uy,fragmentShader:Fy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let _=new Ot;_.setAttribute("position",new _t(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let x=new st(_,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Aa;let m=this.type;this.render=function(E,g,y){if(p.enabled===!1)return;if(p.autoUpdate===!1&&p.needsUpdate===!1)return;if(E.length===0)return;if(this.type===Ko)ze("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Aa;let P=e.getRenderTarget(),D=e.getActiveCubeFace(),C=e.getActiveMipmapLevel(),O=e.state;if(O.setBlending(Vs),O.buffers.depth.getReversed()===!0)O.buffers.color.setClear(0,0,0,0);else O.buffers.color.setClear(1,1,1,1);O.buffers.depth.setTest(!0),O.setScissorTest(!1);let U=m!==this.type;if(U)g.traverse(function(N){if(N.material)if(Array.isArray(N.material))N.material.forEach((W)=>W.needsUpdate=!0);else N.material.needsUpdate=!0});for(let N=0,W=E.length;N<W;N++){let Q=E[N],z=Q.shadow;if(z===void 0){ze("WebGLShadowMap:",Q,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let ie=z.getFrameExtents();if(s.multiply(ie),r.copy(z.mapSize),s.x>h||s.y>h){if(s.x>h)r.x=Math.floor(h/ie.x),s.x=r.x*ie.x,z.mapSize.x=r.x;if(s.y>h)r.y=Math.floor(h/ie.y),s.y=r.y*ie.y,z.mapSize.y=r.y}let Y=e.state.buffers.depth.getReversed();if(z.camera._reversedDepth=Y,z.map===null||U===!0){if(z.map!==null){if(z.map.depthTexture!==null)z.map.depthTexture.dispose(),z.map.depthTexture=null;z.map.dispose()}if(this.type===Cr){if(Q.isPointLight){ze("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new ei(s.x,s.y,{format:$s,type:Qn,minFilter:an,magFilter:an,generateMipmaps:!1}),z.map.texture.name=Q.name+".shadowMap",z.map.depthTexture=new ys(s.x,s.y,fi),z.map.depthTexture.name=Q.name+".shadowMapDepth",z.map.depthTexture.format=qs,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Tn,z.map.depthTexture.magFilter=Tn}else{if(Q.isPointLight)z.map=new Ul(s.x),z.map.depthTexture=new gl(s.x,_s);else z.map=new ei(s.x,s.y),z.map.depthTexture=new ys(s.x,s.y,_s);if(z.map.depthTexture.name=Q.name+".shadowMap",z.map.depthTexture.format=qs,this.type===Aa)z.map.depthTexture.compareFunction=Y?Ah:Th,z.map.depthTexture.minFilter=an,z.map.depthTexture.magFilter=an;else z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Tn,z.map.depthTexture.magFilter=Tn}z.camera.updateProjectionMatrix()}if(z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==s.x||z.map.height!==s.y))z.map.setSize(s.x,s.y);let ne=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();if(Q.isPointLight!==!0)z.updateMatrices(Q,y);let Pe=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:y.layers;for(let Ce=0;Ce<ne;Ce++){let ee=z.getCamera(Ce);if(Q.isPointLight){let{camera:le,matrix:De}=z,Oe=Q.distance||le.far;if(Oe!==le.far)le.far=Oe,le.updateProjectionMatrix();Qa.setFromMatrixPosition(Q.matrixWorld),le.position.copy(Qa),au.copy(le.position),au.add(Oy[Ce]),le.up.copy(By[Ce]),le.lookAt(au),le.updateMatrixWorld(),De.makeTranslation(-Qa.x,-Qa.y,-Qa.z),op.multiplyMatrices(le.projectionMatrix,le.matrixWorldInverse),z._frustum.setFromProjectionMatrix(op,le.coordinateSystem,le.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)e.setRenderTarget(z.map,Ce),e.clear();else{if(Ce===0)e.setRenderTarget(z.map),e.clear();let le=z.getViewport(Ce);a.set(r.x*le.x,r.y*le.y,r.x*le.z,r.y*le.w),O.viewport(a)}i=z.getFrustum(Ce),b(g,y,ee,Q,Pe,this.type)}if(z.isPointLightShadow!==!0&&this.type===Cr)v(z,y);z.needsUpdate=!1}m=this.type,p.needsUpdate=!1,e.setRenderTarget(P,D,C)};function v(E,g){let y=t.update(x);if(d.defines.VSM_SAMPLES!==E.blurSamples)d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0;if(E.mapPass===null)E.mapPass=new ei(s.x,s.y,{format:$s,type:Qn});else if(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)E.mapPass.setSize(E.map.width,E.map.height);d.uniforms.shadow_pass.value=E.map.depthTexture,d.uniforms.resolution.value.set(E.map.width,E.map.height),d.uniforms.radius.value=E.radius,e.setRenderTarget(E.mapPass),e.clear(),e.renderBufferDirect(g,null,y,d,x,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,e.setRenderTarget(E.map),e.clear(),e.renderBufferDirect(g,null,y,f,x,null)}function w(E,g,y,P){let D=null,C=y.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)D=C;else if(D=y.isPointLight===!0?l:o,e.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let O=D.uuid,U=g.uuid,N=c[O];if(N===void 0)N={},c[O]=N;let W=N[U];if(W===void 0)W=D.clone(),N[U]=W,g.addEventListener("dispose",T);D=W}if(D.visible=g.visible,D.wireframe=g.wireframe,P===Cr)D.side=g.shadowSide!==null?g.shadowSide:g.side;else D.side=g.shadowSide!==null?g.shadowSide:u[g.side];if(D.alphaMap=g.alphaMap,D.alphaTest=g.alphaToCoverage===!0?0.5:g.alphaTest,D.map=g.map,D.clipShadows=g.clipShadows,D.clippingPlanes=g.clippingPlanes,D.clipIntersection=g.clipIntersection,D.displacementMap=g.displacementMap,D.displacementScale=g.displacementScale,D.displacementBias=g.displacementBias,D.wireframeLinewidth=g.wireframeLinewidth,D.linewidth=g.linewidth,y.isPointLight===!0&&D.isMeshDistanceMaterial===!0){let O=e.properties.get(D);O.light=y}return D}function b(E,g,y,P,D,C){if(E.visible===!1)return;if(E.layers.test(D)&&(E.isMesh||E.isLine||E.isPoints)){if((E.castShadow||E.receiveShadow&&C===Cr)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,E.matrixWorld);let N=t.update(E),W=E.material;if(Array.isArray(W)){let Q=N.groups;for(let z=0,ie=Q.length;z<ie;z++){let Y=Q[z],ne=W[Y.materialIndex];if(ne&&ne.visible){let Pe=w(E,ne,P,C);E.onBeforeShadow(e,E,g,y,N,Pe,Y),e.renderBufferDirect(y,null,N,Pe,E,Y),E.onAfterShadow(e,E,g,y,N,Pe,Y)}}}else if(W.visible){let Q=w(E,W,P,C);E.onBeforeShadow(e,E,g,y,N,Q,null),e.renderBufferDirect(y,null,N,Q,E,null),E.onAfterShadow(e,E,g,y,N,Q,null)}}}let U=E.children;for(let N=0,W=U.length;N<W;N++)b(U[N],g,y,P,D,C)}function T(E){E.target.removeEventListener("dispose",T);for(let y in c){let P=c[y],D=E.target.uuid;if(D in P)P[D].dispose(),delete P[D]}}}function ky(e,t){function n(){let L=!1,K=new mt,re=null,ue=new mt(0,0,0,0);return{setMask:function(Me){if(re!==Me&&!L)e.colorMask(Me,Me,Me,Me),re=Me},setLocked:function(Me){L=Me},setClear:function(Me,ve,Se,fe,je){if(je===!0)Me*=fe,ve*=fe,Se*=fe;if(K.set(Me,ve,Se,fe),ue.equals(K)===!1)e.clearColor(Me,ve,Se,fe),ue.copy(K)},reset:function(){L=!1,re=null,ue.set(-1,0,0,0)}}}function i(){let L=!1,K=!1,re=null,ue=null,Me=null;return{setReversed:function(ve){if(K!==ve){let Se=t.get("EXT_clip_control");if(ve)Se.clipControlEXT(Se.LOWER_LEFT_EXT,Se.ZERO_TO_ONE_EXT);else Se.clipControlEXT(Se.LOWER_LEFT_EXT,Se.NEGATIVE_ONE_TO_ONE_EXT);K=ve;let fe=Me;Me=null,this.setClear(fe)}},getReversed:function(){return K},setTest:function(ve){if(ve)Ue(e.DEPTH_TEST);else pt(e.DEPTH_TEST)},setMask:function(ve){if(re!==ve&&!L)e.depthMask(ve),re=ve},setFunc:function(ve){if(K)ve=If[ve];if(ue!==ve){switch(ve){case sf:e.depthFunc(e.NEVER);break;case rf:e.depthFunc(e.ALWAYS);break;case af:e.depthFunc(e.LESS);break;case Dc:e.depthFunc(e.LEQUAL);break;case of:e.depthFunc(e.EQUAL);break;case lf:e.depthFunc(e.GEQUAL);break;case cf:e.depthFunc(e.GREATER);break;case hf:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}ue=ve}},setLocked:function(ve){L=ve},setClear:function(ve){if(Me!==ve){if(Me=ve,K)ve=1-ve;e.clearDepth(ve)}},reset:function(){L=!1,re=null,ue=null,Me=null,K=!1}}}function s(){let L=!1,K=null,re=null,ue=null,Me=null,ve=null,Se=null,fe=null,je=null;return{setTest:function(Fe){if(!L)if(Fe)Ue(e.STENCIL_TEST);else pt(e.STENCIL_TEST)},setMask:function(Fe){if(K!==Fe&&!L)e.stencilMask(Fe),K=Fe},setFunc:function(Fe,ye,it){if(re!==Fe||ue!==ye||Me!==it)e.stencilFunc(Fe,ye,it),re=Fe,ue=ye,Me=it},setOp:function(Fe,ye,it){if(ve!==Fe||Se!==ye||fe!==it)e.stencilOp(Fe,ye,it),ve=Fe,Se=ye,fe=it},setLocked:function(Fe){L=Fe},setClear:function(Fe){if(je!==Fe)e.clearStencil(Fe),je=Fe},reset:function(){L=!1,K=null,re=null,ue=null,Me=null,ve=null,Se=null,fe=null,je=null}}}let r=new n,a=new i,o=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,_=[],x=null,p=!1,m=null,v=null,w=null,b=null,T=null,E=null,g=null,y=new Re(0,0,0),P=0,D=!1,C=null,O=null,U=null,N=null,W=null,Q=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,ie=0,Y=e.getParameter(e.VERSION);if(Y.indexOf("WebGL")!==-1)ie=parseFloat(/^WebGL (\d)/.exec(Y)[1]),z=ie>=1;else if(Y.indexOf("OpenGL ES")!==-1)ie=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),z=ie>=2;let ne=null,Pe={},Ce=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),le=new mt().fromArray(Ce),De=new mt().fromArray(ee);function Oe(L,K,re,ue){let Me=new Uint8Array(4),ve=e.createTexture();e.bindTexture(L,ve),e.texParameteri(L,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(L,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Se=0;Se<re;Se++)if(L===e.TEXTURE_3D||L===e.TEXTURE_2D_ARRAY)e.texImage3D(K,0,e.RGBA,1,1,ue,0,e.RGBA,e.UNSIGNED_BYTE,Me);else e.texImage2D(K+Se,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Me);return ve}let ke={};ke[e.TEXTURE_2D]=Oe(e.TEXTURE_2D,e.TEXTURE_2D,1),ke[e.TEXTURE_CUBE_MAP]=Oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ke[e.TEXTURE_2D_ARRAY]=Oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ke[e.TEXTURE_3D]=Oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ue(e.DEPTH_TEST),a.setFunc(Dc),Nt(!1),nn(Cc),Ue(e.CULL_FACE),on(Vs);function Ue(L){if(h[L]!==!0)e.enable(L),h[L]=!0}function pt(L){if(h[L]!==!1)e.disable(L),h[L]=!1}function et(L,K){if(L===e.FRAMEBUFFER){if(d[e.DRAW_FRAMEBUFFER]===K&&d[e.READ_FRAMEBUFFER]===K)return!1;return e.bindFramebuffer(e.FRAMEBUFFER,K),d[e.DRAW_FRAMEBUFFER]=K,d[e.READ_FRAMEBUFFER]=K,!0}if(d[L]===K)return!1;return e.bindFramebuffer(L,K),d[L]=K,!0}function Ze(L){if(L===e.FRAMEBUFFER)L=e.DRAW_FRAMEBUFFER;return d[L]||null}function Dt(L,K){let re=_,ue=!1;if(L){if(re=f.get(K),re===void 0)re=[],f.set(K,re);let Me=L.textures;if(re.length!==Me.length||re[0]!==e.COLOR_ATTACHMENT0){for(let ve=0,Se=Me.length;ve<Se;ve++)re[ve]=e.COLOR_ATTACHMENT0+ve;re.length=Me.length,ue=!0}}else if(re[0]!==e.BACK)re[0]=e.BACK,ue=!0;if(ue)e.drawBuffers(re)}function ht(L){if(x!==L)return e.useProgram(L),x=L,!0;return!1}let kt={[Ir]:e.FUNC_ADD,[kd]:e.FUNC_SUBTRACT,[Hd]:e.FUNC_REVERSE_SUBTRACT};kt[Gd]=e.MIN,kt[Vd]=e.MAX;let $t={[jo]:e.ZERO,[Pr]:e.ONE,[Wd]:e.SRC_COLOR,[qd]:e.SRC_ALPHA,[jd]:e.SRC_ALPHA_SATURATE,[Kd]:e.DST_COLOR,[Yd]:e.DST_ALPHA,[Xd]:e.ONE_MINUS_SRC_COLOR,[$d]:e.ONE_MINUS_SRC_ALPHA,[Jd]:e.ONE_MINUS_DST_COLOR,[Zd]:e.ONE_MINUS_DST_ALPHA,[Qd]:e.CONSTANT_COLOR,[ef]:e.ONE_MINUS_CONSTANT_COLOR,[tf]:e.CONSTANT_ALPHA,[nf]:e.ONE_MINUS_CONSTANT_ALPHA};function on(L,K,re,ue,Me,ve,Se,fe,je,Fe){if(L===Vs){if(p===!0)pt(e.BLEND),p=!1;return}if(p===!1)Ue(e.BLEND),p=!0;if(L!==Jo){if(L!==m||Fe!==D){if(v!==Ir||T!==Ir)e.blendEquation(e.FUNC_ADD),v=Ir,T=Ir;if(Fe)switch(L){case Ra:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ic:e.blendFunc(e.ONE,e.ONE);break;case Pc:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Lc:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:$e("WebGLState: Invalid blending: ",L);break}else switch(L){case Ra:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Ic:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case Pc:$e("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Lc:$e("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:$e("WebGLState: Invalid blending: ",L);break}w=null,b=null,E=null,g=null,y.set(0,0,0),P=0,m=L,D=Fe}return}if(Me=Me||K,ve=ve||re,Se=Se||ue,K!==v||Me!==T)e.blendEquationSeparate(kt[K],kt[Me]),v=K,T=Me;if(re!==w||ue!==b||ve!==E||Se!==g)e.blendFuncSeparate($t[re],$t[ue],$t[ve],$t[Se]),w=re,b=ue,E=ve,g=Se;if(fe.equals(y)===!1||je!==P)e.blendColor(fe.r,fe.g,fe.b,je),y.copy(fe),P=je;m=L,D=!1}function Un(L,K){L.side===xt?pt(e.CULL_FACE):Ue(e.CULL_FACE);let re=L.side===En;if(K)re=!re;Nt(re),L.blending===Ra&&L.transparent===!1?on(Vs):on(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let ue=L.stencilWrite;if(o.setTest(ue),ue)o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass);fn(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Ue(e.SAMPLE_ALPHA_TO_COVERAGE):pt(e.SAMPLE_ALPHA_TO_COVERAGE)}function Nt(L){if(C!==L){if(L)e.frontFace(e.CW);else e.frontFace(e.CCW);C=L}}function nn(L){if(L!==Bd){if(Ue(e.CULL_FACE),L!==O)if(L===Cc)e.cullFace(e.BACK);else if(L===zd)e.cullFace(e.FRONT);else e.cullFace(e.FRONT_AND_BACK)}else pt(e.CULL_FACE);O=L}function dn(L){if(L!==U){if(z)e.lineWidth(L);U=L}}function fn(L,K,re){if(L){if(Ue(e.POLYGON_OFFSET_FILL),N!==K||W!==re){if(N=K,W=re,a.getReversed())K=-K,re=-re;e.polygonOffset(K,re)}}else pt(e.POLYGON_OFFSET_FILL)}function Mn(L){if(L)Ue(e.SCISSOR_TEST);else pt(e.SCISSOR_TEST)}function B(L){if(L===void 0)L=e.TEXTURE0+Q-1;if(ne!==L)e.activeTexture(L),ne=L}function jt(L,K,re){if(re===void 0)if(ne===null)re=e.TEXTURE0+Q-1;else re=ne;let ue=Pe[re];if(ue===void 0)ue={type:void 0,texture:void 0},Pe[re]=ue;if(ue.type!==L||ue.texture!==K){if(ne!==re)e.activeTexture(re),ne=re;e.bindTexture(L,K||ke[L]),ue.type=L,ue.texture=K}}function Mt(){let L=Pe[ne];if(L!==void 0&&L.type!==void 0)e.bindTexture(L.type,null),L.type=void 0,L.texture=void 0}function Yt(){try{e.compressedTexImage2D(...arguments)}catch(L){$e("WebGLState:",L)}}function se(){try{e.compressedTexImage3D(...arguments)}catch(L){$e("WebGLState:",L)}}function yt(){try{e.texSubImage2D(...arguments)}catch(L){$e("WebGLState:",L)}}function We(){try{e.texSubImage3D(...arguments)}catch(L){$e("WebGLState:",L)}}function Ye(){try{e.compressedTexSubImage2D(...arguments)}catch(L){$e("WebGLState:",L)}}function pn(){try{e.compressedTexSubImage3D(...arguments)}catch(L){$e("WebGLState:",L)}}function A(){try{e.texStorage2D(...arguments)}catch(L){$e("WebGLState:",L)}}function M(){try{e.texStorage3D(...arguments)}catch(L){$e("WebGLState:",L)}}function G(){try{e.texImage2D(...arguments)}catch(L){$e("WebGLState:",L)}}function ae(){try{e.texImage3D(...arguments)}catch(L){$e("WebGLState:",L)}}function te(L){if(u[L]!==void 0)return u[L];else return e.getParameter(L)}function oe(L,K){if(u[L]!==K)e.pixelStorei(L,K),u[L]=K}function me(L){if(le.equals(L)===!1)e.scissor(L.x,L.y,L.z,L.w),le.copy(L)}function Z(L){if(De.equals(L)===!1)e.viewport(L.x,L.y,L.z,L.w),De.copy(L)}function j(L,K){let re=c.get(K);if(re===void 0)re=new WeakMap,c.set(K,re);let ue=re.get(L);if(ue===void 0)ue=e.getUniformBlockIndex(K,L.name),e.uniformBlockBinding(K,ue,ue),re.set(L,ue)}function he(L,K,re){let Me=c.get(K).get(L);if(l[Me]!==re)e.bindBufferBase(e.UNIFORM_BUFFER,Me,re),l[Me]=re}function Ie(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),a.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),h={},u={},ne=null,Pe={},d={},l={},f=new WeakMap,_=[],x=null,p=!1,m=null,v=null,w=null,b=null,T=null,E=null,g=null,y=new Re(0,0,0),P=0,D=!1,C=null,O=null,U=null,N=null,W=null,le.set(0,0,e.canvas.width,e.canvas.height),De.set(0,0,e.canvas.width,e.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ue,disable:pt,bindFramebuffer:et,getBoundFramebuffer:Ze,drawBuffers:Dt,useProgram:ht,setBlending:on,setMaterial:Un,setFlipSided:Nt,setCullFace:nn,setLineWidth:dn,setPolygonOffset:fn,setScissorTest:Mn,activeTexture:B,bindTexture:jt,unbindTexture:Mt,compressedTexImage2D:Yt,compressedTexImage3D:se,texImage2D:G,texImage3D:ae,pixelStorei:oe,getParameter:te,updateUBOMapping:j,uniformBlockBinding:he,texStorage2D:A,texStorage3D:M,texSubImage2D:yt,texSubImage3D:We,compressedTexSubImage2D:Ye,compressedTexSubImage3D:pn,scissor:me,viewport:Z,reset:Ie}}function Hy(e,t,n,i,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new _e,h=new WeakMap,u=new Set,d,f=new WeakMap,_=new Set,x=new FinalizationRegistry((A)=>_.delete(A)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(A){}function m(A,M){return p?new OffscreenCanvas(A,M):Ar("canvas")}function v(A,M,G){let ae=1,te=pn(A);if(te.width>G||te.height>G)ae=G/Math.max(te.width,te.height);if(ae<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let oe=Math.floor(ae*te.width),me=Math.floor(ae*te.height);if(d===void 0)d=m(oe,me);let Z=M?m(oe,me):d;return Z.width=oe,Z.height=me,Z.getContext("2d").drawImage(A,0,0,oe,me),ze("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+oe+"x"+me+")."),Z}else{if("data"in A)ze("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+").");return A}return A}function w(A){if(A.type===fi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1))return!1;return A.generateMipmaps}function b(A){e.generateMipmap(A)}function T(A){if(A.isWebGLCubeRenderTarget)return e.TEXTURE_CUBE_MAP;if(A.isWebGL3DRenderTarget)return e.TEXTURE_3D;if(A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture)return e.TEXTURE_2D_ARRAY;return e.TEXTURE_2D}function E(A,M,G,ae,te,oe=!1){if(A!==null){if(e[A]!==void 0)return e[A];ze("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let me;if(ae){if(me=t.get("EXT_texture_norm16"),!me)ze("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let Z=M;if(M===e.RED){if(G===e.FLOAT)Z=e.R32F;if(G===e.HALF_FLOAT)Z=e.R16F;if(G===e.UNSIGNED_BYTE)Z=e.R8;if(G===e.UNSIGNED_SHORT&&me)Z=me.R16_EXT;if(G===e.SHORT&&me)Z=me.R16_SNORM_EXT}if(M===e.RED_INTEGER){if(G===e.UNSIGNED_BYTE)Z=e.R8UI;if(G===e.UNSIGNED_SHORT)Z=e.R16UI;if(G===e.UNSIGNED_INT)Z=e.R32UI;if(G===e.BYTE)Z=e.R8I;if(G===e.SHORT)Z=e.R16I;if(G===e.INT)Z=e.R32I}if(M===e.RG){if(G===e.FLOAT)Z=e.RG32F;if(G===e.HALF_FLOAT)Z=e.RG16F;if(G===e.UNSIGNED_BYTE)Z=e.RG8;if(G===e.UNSIGNED_SHORT&&me)Z=me.RG16_EXT;if(G===e.SHORT&&me)Z=me.RG16_SNORM_EXT}if(M===e.RG_INTEGER){if(G===e.UNSIGNED_BYTE)Z=e.RG8UI;if(G===e.UNSIGNED_SHORT)Z=e.RG16UI;if(G===e.UNSIGNED_INT)Z=e.RG32UI;if(G===e.BYTE)Z=e.RG8I;if(G===e.SHORT)Z=e.RG16I;if(G===e.INT)Z=e.RG32I}if(M===e.RGB_INTEGER){if(G===e.UNSIGNED_BYTE)Z=e.RGB8UI;if(G===e.UNSIGNED_SHORT)Z=e.RGB16UI;if(G===e.UNSIGNED_INT)Z=e.RGB32UI;if(G===e.BYTE)Z=e.RGB8I;if(G===e.SHORT)Z=e.RGB16I;if(G===e.INT)Z=e.RGB32I}if(M===e.RGBA_INTEGER){if(G===e.UNSIGNED_BYTE)Z=e.RGBA8UI;if(G===e.UNSIGNED_SHORT)Z=e.RGBA16UI;if(G===e.UNSIGNED_INT)Z=e.RGBA32UI;if(G===e.BYTE)Z=e.RGBA8I;if(G===e.SHORT)Z=e.RGBA16I;if(G===e.INT)Z=e.RGBA32I}if(M===e.RGB){if(G===e.UNSIGNED_SHORT&&me)Z=me.RGB16_EXT;if(G===e.SHORT&&me)Z=me.RGB16_SNORM_EXT;if(G===e.UNSIGNED_INT_5_9_9_9_REV)Z=e.RGB9_E5;if(G===e.UNSIGNED_INT_10F_11F_11F_REV)Z=e.R11F_G11F_B10F}if(M===e.RGBA){let j=oe?Eh:ot.getTransfer(te);if(G===e.FLOAT)Z=e.RGBA32F;if(G===e.HALF_FLOAT)Z=e.RGBA16F;if(G===e.UNSIGNED_BYTE)Z=j===Ut?e.SRGB8_ALPHA8:e.RGBA8;if(G===e.UNSIGNED_SHORT&&me)Z=me.RGBA16_EXT;if(G===e.SHORT&&me)Z=me.RGBA16_SNORM_EXT;if(G===e.UNSIGNED_SHORT_4_4_4_4)Z=e.RGBA4;if(G===e.UNSIGNED_SHORT_5_5_5_1)Z=e.RGB5_A1}if(Z===e.R16F||Z===e.R32F||Z===e.RG16F||Z===e.RG32F||Z===e.RGBA16F||Z===e.RGBA32F)t.get("EXT_color_buffer_float");return Z}function g(A,M){let G;if(A){if(M===null||M===_s||M===Xs)G=e.DEPTH24_STENCIL8;else if(M===fi)G=e.DEPTH32F_STENCIL8;else if(M===Da)G=e.DEPTH24_STENCIL8,ze("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(M===null||M===_s||M===Xs)G=e.DEPTH_COMPONENT24;else if(M===fi)G=e.DEPTH_COMPONENT32F;else if(M===Da)G=e.DEPTH_COMPONENT16;return G}function y(A,M){if(w(A)===!0||A.isFramebufferTexture&&A.minFilter!==Tn&&A.minFilter!==an)return Math.log2(Math.max(M.width,M.height))+1;else if(A.mipmaps.length>0)return A.mipmaps.length;else if(A.isCompressedTexture&&Array.isArray(A.image))return M.mipmaps.length;else return 1}function P(A){let M=new WeakRef(A);i.get(A).__ref=M,_.add(M),x.register(A,M,M)}function D(A){let M=i.get(A).__ref;if(M===void 0)return;_.delete(M),x.unregister(M)}function C(A){U(A.target)}function O(A){N(A.target)}function U(A){if(A.removeEventListener("dispose",C),D(A),Q(A),A.isVideoTexture)h.delete(A);if(A.isHTMLTexture)u.delete(A)}function N(A){A.removeEventListener("dispose",O),D(A),ie(A)}function W(){for(let A of _){let M=A.deref();if(M===void 0)continue;if(M.isRenderTarget===!0)N(M);else U(M)}_.clear(),u.clear()}function Q(A){let M=i.get(A);if(M.__webglInit===void 0)return;let G=A.source,ae=f.get(G);if(ae){let te=ae[M.__cacheKey];if(te.usedTimes--,te.usedTimes===0)z(A);if(Object.keys(ae).length===0)f.delete(G)}i.remove(A)}function z(A){let M=i.get(A);e.deleteTexture(M.__webglTexture);let G=A.source,ae=f.get(G);delete ae[M.__cacheKey],a.memory.textures--}function ie(A){let M=i.get(A);if(M.__depthDisposeCallback)M.__depthDisposeCallback();let G=A.depthTexture;if(G&&G.renderTarget===A)U(G);if(A.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(M.__webglFramebuffer[te]))for(let oe=0;oe<M.__webglFramebuffer[te].length;oe++)e.deleteFramebuffer(M.__webglFramebuffer[te][oe]);else e.deleteFramebuffer(M.__webglFramebuffer[te]);if(M.__webglDepthbuffer)e.deleteRenderbuffer(M.__webglDepthbuffer[te])}else{if(Array.isArray(M.__webglFramebuffer))for(let te=0;te<M.__webglFramebuffer.length;te++)e.deleteFramebuffer(M.__webglFramebuffer[te]);else e.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer)e.deleteRenderbuffer(M.__webglDepthbuffer);if(M.__webglMultisampledFramebuffer)e.deleteFramebuffer(M.__webglMultisampledFramebuffer);if(M.__webglColorRenderbuffer){for(let te=0;te<M.__webglColorRenderbuffer.length;te++)if(M.__webglColorRenderbuffer[te])e.deleteRenderbuffer(M.__webglColorRenderbuffer[te])}if(M.__webglDepthRenderbuffer)e.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let ae=A.textures;for(let te=0,oe=ae.length;te<oe;te++){let me=i.get(ae[te]);if(me.__webglTexture)e.deleteTexture(me.__webglTexture),a.memory.textures--;i.remove(ae[te])}i.remove(A)}let Y=0;function ne(){Y=0}function Pe(){return Y}function Ce(A){Y=A}function ee(){let A=Y;if(A>=s.maxTextures)ze("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+s.maxTextures);return Y+=1,A}function le(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.mipmapsAutoUpdate),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function De(A,M){let G=i.get(A);if(A.isVideoTexture)We(A);if(A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&G.__version!==A.version){let ae=A.image;if(ae===null)ze("WebGLRenderer: Texture marked for update but no image data found.");else if(ae.complete===!1)ze("WebGLRenderer: Texture marked for update but image is incomplete");else{on(G,A,M);return}}else if(A.isExternalTexture)G.__webglTexture=A.sourceTexture?A.sourceTexture:null;n.bindTexture(e.TEXTURE_2D,G.__webglTexture,e.TEXTURE0+M)}function Oe(A,M){let G=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){on(G,A,M);return}else if(A.isExternalTexture)G.__webglTexture=A.sourceTexture?A.sourceTexture:null;n.bindTexture(e.TEXTURE_2D_ARRAY,G.__webglTexture,e.TEXTURE0+M)}function ke(A,M){let G=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&G.__version!==A.version){on(G,A,M);return}n.bindTexture(e.TEXTURE_3D,G.__webglTexture,e.TEXTURE0+M)}function Ue(A,M){let G=i.get(A);if(A.version>0&&G.__version!==A.version){Un(G,A,M);return}n.bindTexture(e.TEXTURE_CUBE_MAP,G.__webglTexture,e.TEXTURE0+M)}let pt={[Ti]:e.REPEAT,[Lr]:e.CLAMP_TO_EDGE,[Qo]:e.MIRRORED_REPEAT},et={[Tn]:e.NEAREST,[Dr]:e.NEAREST_MIPMAP_NEAREST,[La]:e.NEAREST_MIPMAP_LINEAR,[an]:e.LINEAR,[el]:e.LINEAR_MIPMAP_NEAREST,[ui]:e.LINEAR_MIPMAP_LINEAR},Ze={[Sf]:e.NEVER,[Rh]:e.ALWAYS,[bf]:e.LESS,[Th]:e.LEQUAL,[wf]:e.EQUAL,[Ah]:e.GEQUAL,[Ef]:e.GREATER,[Tf]:e.NOTEQUAL};function Dt(A,M){let{magFilter:G,minFilter:ae}=M;if(M.type===fi&&M.format!==qs&&M.format!==Ki&&t.has("OES_texture_float_linear")===!1){if(G!==Tn||ae!==Tn&&ae!==Dr)Jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.");G=Tn,ae=ae!==Tn&&ae!==an&&M.mipmaps.length>0?Dr:Tn}if(e.texParameteri(A,e.TEXTURE_WRAP_S,pt[M.wrapS]),e.texParameteri(A,e.TEXTURE_WRAP_T,pt[M.wrapT]),A===e.TEXTURE_3D||A===e.TEXTURE_2D_ARRAY)e.texParameteri(A,e.TEXTURE_WRAP_R,pt[M.wrapR]);if(e.texParameteri(A,e.TEXTURE_MAG_FILTER,et[G]),e.texParameteri(A,e.TEXTURE_MIN_FILTER,et[ae]),M.compareFunction)e.texParameteri(A,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(A,e.TEXTURE_COMPARE_FUNC,Ze[M.compareFunction]);if(t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Tn)return;if(M.minFilter!==La&&M.minFilter!==ui)return;if(M.type===fi&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||i.get(M).__currentAnisotropy){let te=t.get("EXT_texture_filter_anisotropic");e.texParameterf(A,te.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),i.get(M).__currentAnisotropy=M.anisotropy}}}function ht(A,M){let G=!1;if(A.__webglInit===void 0)A.__webglInit=!0,M.addEventListener("dispose",C),P(M);let ae=M.source,te=f.get(ae);if(te===void 0)te={},f.set(ae,te);let oe=le(M);if(oe!==A.__cacheKey){if(te[oe]===void 0)te[oe]={texture:e.createTexture(),usedTimes:0},a.memory.textures++,G=!0;te[oe].usedTimes++;let me=te[A.__cacheKey];if(me!==void 0){if(te[A.__cacheKey].usedTimes--,me.usedTimes===0)z(M)}A.__cacheKey=oe,A.__webglTexture=te[oe].texture}return G}function kt(A,M,G){return Math.floor(Math.floor(A/G)/M)}function $t(A,M,G,ae){let oe=A.updateRanges;if(oe.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,M.width,M.height,G,ae,M.data);else{oe.sort((Ie,L)=>Ie.start-L.start);let me=0;for(let Ie=1;Ie<oe.length;Ie++){let L=oe[me],K=oe[Ie],re=L.start+L.count,ue=kt(K.start,M.width,4),Me=kt(L.start,M.width,4);if(K.start<=re+1&&ue===Me&&kt(K.start+K.count-1,M.width,4)===ue)L.count=Math.max(L.count,K.start+K.count-L.start);else++me,oe[me]=K}oe.length=me+1;let Z=n.getParameter(e.UNPACK_ROW_LENGTH),j=n.getParameter(e.UNPACK_SKIP_PIXELS),he=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,M.width);for(let Ie=0,L=oe.length;Ie<L;Ie++){let K=oe[Ie],re=Math.floor(K.start/4),ue=Math.ceil(K.count/4),Me=re%M.width,ve=Math.floor(re/M.width),Se=ue,fe=1;n.pixelStorei(e.UNPACK_SKIP_PIXELS,Me),n.pixelStorei(e.UNPACK_SKIP_ROWS,ve),n.texSubImage2D(e.TEXTURE_2D,0,Me,ve,Se,1,G,ae,M.data)}A.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,Z),n.pixelStorei(e.UNPACK_SKIP_PIXELS,j),n.pixelStorei(e.UNPACK_SKIP_ROWS,he)}}function on(A,M,G){let ae=e.TEXTURE_2D;if(M.isDataArrayTexture||M.isCompressedArrayTexture)ae=e.TEXTURE_2D_ARRAY;if(M.isData3DTexture)ae=e.TEXTURE_3D;let te=ht(A,M),oe=M.source;n.bindTexture(ae,A.__webglTexture,e.TEXTURE0+G);let me=i.get(oe);if(oe.version!==me.__version||te===!0){if(n.activeTexture(e.TEXTURE0+G),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let fe=ot.getPrimaries(ot.workingColorSpace),je=M.colorSpace===Ji?null:ot.getPrimaries(M.colorSpace),Fe=M.colorSpace===Ji||fe===je?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}n.pixelStorei(e.UNPACK_ALIGNMENT,M.unpackAlignment);let j=v(M.image,!1,s.maxTextureSize);j=Ye(M,j);let he=r.convert(M.format,M.colorSpace),Ie=r.convert(M.type),L=E(M.internalFormat,he,Ie,M.normalized,M.colorSpace,M.isVideoTexture);Dt(ae,M);let K,re=M.mipmaps,ue=M.isVideoTexture!==!0,Me=me.__version===void 0||te===!0,ve=oe.dataReady,Se=y(M,j);if(M.isDepthTexture){if(L=g(M.format===Ki,M.type),Me)if(ue)n.texStorage2D(e.TEXTURE_2D,1,L,j.width,j.height);else n.texImage2D(e.TEXTURE_2D,0,L,j.width,j.height,0,he,Ie,null)}else if(M.isDataTexture)if(re.length>0){if(ue&&Me)n.texStorage2D(e.TEXTURE_2D,Se,L,re[0].width,re[0].height);for(let fe=0,je=re.length;fe<je;fe++)if(K=re[fe],ue){if(ve)n.texSubImage2D(e.TEXTURE_2D,fe,0,0,K.width,K.height,he,Ie,K.data)}else n.texImage2D(e.TEXTURE_2D,fe,L,K.width,K.height,0,he,Ie,K.data);M.generateMipmaps=!1}else if(ue){if(Me)n.texStorage2D(e.TEXTURE_2D,Se,L,j.width,j.height);if(ve)$t(M,j,he,Ie)}else n.texImage2D(e.TEXTURE_2D,0,L,j.width,j.height,0,he,Ie,j.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){if(ue&&Me)n.texStorage3D(e.TEXTURE_2D_ARRAY,Se,L,re[0].width,re[0].height,j.depth);for(let fe=0,je=re.length;fe<je;fe++)if(K=re[fe],M.format!==pi)if(he!==null)if(ue){if(ve)if(M.layerUpdates.size>0){let Fe=su(K.width,K.height,M.format,M.type);for(let ye of M.layerUpdates){let it=K.data.subarray(ye*Fe/K.data.BYTES_PER_ELEMENT,(ye+1)*Fe/K.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,fe,0,0,ye,K.width,K.height,1,he,it)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,fe,0,0,0,K.width,K.height,j.depth,he,K.data)}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,fe,L,K.width,K.height,j.depth,0,K.data,0,0);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(ue){if(ve)n.texSubImage3D(e.TEXTURE_2D_ARRAY,fe,0,0,0,K.width,K.height,j.depth,he,Ie,K.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,fe,L,K.width,K.height,j.depth,0,he,Ie,K.data);if(M.layerUpdates.size>0)M.clearLayerUpdates()}else{if(ue&&Me)n.texStorage2D(e.TEXTURE_2D,Se,L,re[0].width,re[0].height);for(let fe=0,je=re.length;fe<je;fe++)if(K=re[fe],M.format!==pi)if(he!==null)if(ue){if(ve)n.compressedTexSubImage2D(e.TEXTURE_2D,fe,0,0,K.width,K.height,he,K.data)}else n.compressedTexImage2D(e.TEXTURE_2D,fe,L,K.width,K.height,0,K.data);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(ue){if(ve)n.texSubImage2D(e.TEXTURE_2D,fe,0,0,K.width,K.height,he,Ie,K.data)}else n.texImage2D(e.TEXTURE_2D,fe,L,K.width,K.height,0,he,Ie,K.data)}else if(M.isDataArrayTexture)if(ue){if(Me)n.texStorage3D(e.TEXTURE_2D_ARRAY,Se,L,j.width,j.height,j.depth);if(ve)if(M.layerUpdates.size>0){let fe=su(j.width,j.height,M.format,M.type);for(let je of M.layerUpdates){let Fe=j.data.subarray(je*fe/j.data.BYTES_PER_ELEMENT,(je+1)*fe/j.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,je,j.width,j.height,1,he,Ie,Fe)}M.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,he,Ie,j.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,L,j.width,j.height,j.depth,0,he,Ie,j.data);else if(M.isData3DTexture)if(ue){if(Me)n.texStorage3D(e.TEXTURE_3D,Se,L,j.width,j.height,j.depth);if(ve)n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,he,Ie,j.data)}else n.texImage3D(e.TEXTURE_3D,0,L,j.width,j.height,j.depth,0,he,Ie,j.data);else if(M.isFramebufferTexture){if(Me)if(ue)n.texStorage2D(e.TEXTURE_2D,Se,L,j.width,j.height);else{let{width:fe,height:je}=j;for(let Fe=0;Fe<Se;Fe++)n.texImage2D(e.TEXTURE_2D,Fe,L,fe,je,0,he,Ie,null),fe>>=1,je>>=1}}else if(M.isHTMLTexture){if(typeof e.texElementSubImage2D==="function"){let fe=e.canvas;if(fe.getAttribute("content")!=="drawable")fe.setAttribute("content","drawable");if(!j.hasAttribute("drawable"))j.setAttribute("drawable","");if(j.parentNode!==fe){fe.appendChild(j),u.add(M),fe.onpaint=(it)=>{let Zt=it.changedElements;for(let Rn of u)if(Zt.includes(Rn.image))Rn.needsUpdate=!0},fe.requestPaint();return}let je;try{je=fe.getElementImageDefaultSize(j)}catch(it){if(it.name!=="InvalidStateError")throw it;fe.requestPaint();return}let Fe=Math.ceil(je.width),ye=Math.ceil(je.height);if(Fe===0||ye===0)return;if(Me||A.__width!==Fe||A.__height!==ye)n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,Fe,ye,0,e.RGBA,e.UNSIGNED_BYTE,null),A.__width=Fe,A.__height=ye;e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,j,{width:Fe,height:ye}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(re.length>0){if(ue&&Me){let fe=pn(re[0]);n.texStorage2D(e.TEXTURE_2D,Se,L,fe.width,fe.height)}for(let fe=0,je=re.length;fe<je;fe++)if(K=re[fe],ue){if(ve)n.texSubImage2D(e.TEXTURE_2D,fe,0,0,he,Ie,K)}else n.texImage2D(e.TEXTURE_2D,fe,L,he,Ie,K);M.generateMipmaps=!1}else if(ue){if(Me){let fe=pn(j);n.texStorage2D(e.TEXTURE_2D,Se,L,fe.width,fe.height)}if(ve)n.texSubImage2D(e.TEXTURE_2D,0,0,0,he,Ie,j)}else n.texImage2D(e.TEXTURE_2D,0,L,he,Ie,j);if(w(M)&&M.mipmapsAutoUpdate===!0)b(ae);if(me.__version=oe.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function Un(A,M,G){if(M.image.length!==6)return;let ae=ht(A,M),te=M.source;n.bindTexture(e.TEXTURE_CUBE_MAP,A.__webglTexture,e.TEXTURE0+G);let oe=i.get(te);if(te.version!==oe.__version||ae===!0){n.activeTexture(e.TEXTURE0+G);let me=ot.getPrimaries(ot.workingColorSpace),Z=M.colorSpace===Ji?null:ot.getPrimaries(M.colorSpace),j=M.colorSpace===Ji||me===Z?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,M.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,M.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let he=M.isCompressedTexture||M.image[0].isCompressedTexture,Ie=M.image[0]&&M.image[0].isDataTexture,L=[];for(let ye=0;ye<6;ye++){if(!he&&!Ie)L[ye]=v(M.image[ye],!0,s.maxCubemapSize);else L[ye]=Ie?M.image[ye].image:M.image[ye];L[ye]=Ye(M,L[ye])}let K=L[0],re=r.convert(M.format,M.colorSpace),ue=r.convert(M.type),Me=E(M.internalFormat,re,ue,M.normalized,M.colorSpace),ve=M.isVideoTexture!==!0,Se=oe.__version===void 0||ae===!0,fe=te.dataReady,je=y(M,K);Dt(e.TEXTURE_CUBE_MAP,M);let Fe;if(M.isDepthTexture){if(Me=g(M.format===Ki,M.type),Se)if(ve)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,Me,K.width,K.height);else for(let ye=0;ye<6;ye++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Me,K.width,K.height,0,re,ue,null)}else if(he){if(ve&&Se)n.texStorage2D(e.TEXTURE_CUBE_MAP,je,Me,K.width,K.height);for(let ye=0;ye<6;ye++){Fe=L[ye].mipmaps;for(let it=0;it<Fe.length;it++){let Zt=Fe[it];if(M.format!==pi)if(re!==null)if(ve){if(fe)n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it,0,0,Zt.width,Zt.height,re,Zt.data)}else n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it,Me,Zt.width,Zt.height,0,Zt.data);else ze("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(ve){if(fe)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it,0,0,Zt.width,Zt.height,re,ue,Zt.data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it,Me,Zt.width,Zt.height,0,re,ue,Zt.data)}}}else{if(Fe=M.mipmaps,ve&&Se){if(Fe.length>0)je++;let ye=pn(L[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,je,Me,ye.width,ye.height)}for(let ye=0;ye<6;ye++)if(Ie){if(ve){if(fe)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,L[ye].width,L[ye].height,re,ue,L[ye].data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Me,L[ye].width,L[ye].height,0,re,ue,L[ye].data);for(let it=0;it<Fe.length;it++){let Rn=Fe[it].image[ye].image;if(ve){if(fe)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it+1,0,0,Rn.width,Rn.height,re,ue,Rn.data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it+1,Me,Rn.width,Rn.height,0,re,ue,Rn.data)}}else{if(ve){if(fe)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,0,0,re,ue,L[ye])}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,0,Me,re,ue,L[ye]);for(let it=0;it<Fe.length;it++){let Zt=Fe[it];if(ve){if(fe)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it+1,0,0,re,ue,Zt.image[ye])}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+ye,it+1,Me,re,ue,Zt.image[ye])}}}if(w(M)&&M.mipmapsAutoUpdate===!0)b(e.TEXTURE_CUBE_MAP);if(oe.__version=te.version,M.onUpdate)M.onUpdate(M)}A.__version=M.version}function Nt(A,M,G,ae,te,oe){let me=r.convert(G.format,G.colorSpace),Z=r.convert(G.type),j=E(G.internalFormat,me,Z,G.normalized,G.colorSpace),he=i.get(M),Ie=i.get(G);if(Ie.__renderTarget=M,!he.__hasExternalTextures){let L=Math.max(1,M.width>>oe),K=Math.max(1,M.height>>oe);if(te===e.TEXTURE_3D||te===e.TEXTURE_2D_ARRAY)n.texImage3D(te,oe,j,L,K,M.depth,0,me,Z,null);else n.texImage2D(te,oe,j,L,K,0,me,Z,null)}if(n.bindFramebuffer(e.FRAMEBUFFER,A),yt(M))o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ae,te,Ie.__webglTexture,0,se(M));else if(te===e.TEXTURE_2D||te>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)e.framebufferTexture2D(e.FRAMEBUFFER,ae,te,Ie.__webglTexture,oe);n.bindFramebuffer(e.FRAMEBUFFER,null)}function nn(A,M,G){if(e.bindRenderbuffer(e.RENDERBUFFER,A),M.depthBuffer){let ae=M.depthTexture,te=ae&&ae.isDepthTexture?ae.type:null,oe=g(M.stencilBuffer,te),me=M.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(yt(M))o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,se(M),oe,M.width,M.height);else if(G)e.renderbufferStorageMultisample(e.RENDERBUFFER,se(M),oe,M.width,M.height);else e.renderbufferStorage(e.RENDERBUFFER,oe,M.width,M.height);e.framebufferRenderbuffer(e.FRAMEBUFFER,me,e.RENDERBUFFER,A)}else{let ae=M.textures;for(let te=0;te<ae.length;te++){let oe=ae[te],me=r.convert(oe.format,oe.colorSpace),Z=r.convert(oe.type),j=E(oe.internalFormat,me,Z,oe.normalized,oe.colorSpace);if(yt(M))o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,se(M),j,M.width,M.height);else if(G)e.renderbufferStorageMultisample(e.RENDERBUFFER,se(M),j,M.width,M.height);else e.renderbufferStorage(e.RENDERBUFFER,j,M.width,M.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function dn(A,M,G){let ae=M.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=i.get(M.depthTexture);te.__renderTarget=M;let oe=ae?M.depthTexture.image[0]:M.depthTexture.image;if(!te.__webglTexture||oe.width!==M.width||oe.height!==M.height)oe.width=M.width,oe.height=M.height,M.depthTexture.needsUpdate=!0;if(ae)Ue(M.depthTexture,0);else De(M.depthTexture,0);let me=te.__webglTexture,Z=se(M),j=ae?e.TEXTURE_CUBE_MAP_POSITIVE_X+G:e.TEXTURE_2D,he=M.depthTexture.format===Ki?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(M.depthTexture.format===qs)if(yt(M))o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,he,j,me,0,Z);else e.framebufferTexture2D(e.FRAMEBUFFER,he,j,me,0);else if(M.depthTexture.format===Ki)if(yt(M))o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,he,j,me,0,Z);else e.framebufferTexture2D(e.FRAMEBUFFER,he,j,me,0);else throw Error("THREE.WebGLTextures: Unknown depthTexture format.")}function fn(A){let M=i.get(A),G=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let ae=A.depthTexture;if(M.__depthDisposeCallback)M.__depthDisposeCallback();if(ae){let te=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,ae.removeEventListener("dispose",te)};ae.addEventListener("dispose",te),M.__depthDisposeCallback=te}M.__boundDepthTexture=ae}if(A.depthTexture&&!M.__autoAllocateDepthBuffer)if(G)for(let ae=0;ae<6;ae++)dn(M.__webglFramebuffer[ae],A,ae);else if(A.texture.mipmaps.length>0)dn(M.__webglFramebuffer[0],A,0);else dn(M.__webglFramebuffer,A,0);else if(G){M.__webglDepthbuffer=[];for(let ae=0;ae<6;ae++)if(n.bindFramebuffer(e.FRAMEBUFFER,M.__webglFramebuffer[ae]),M.__webglDepthbuffer[ae]===void 0)M.__webglDepthbuffer[ae]=e.createRenderbuffer(),nn(M.__webglDepthbuffer[ae],A,!1);else{let te=A.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,oe=M.__webglDepthbuffer[ae];e.bindRenderbuffer(e.RENDERBUFFER,oe),e.framebufferRenderbuffer(e.FRAMEBUFFER,te,e.RENDERBUFFER,oe)}}else{if(A.texture.mipmaps.length>0)n.bindFramebuffer(e.FRAMEBUFFER,M.__webglFramebuffer[0]);else n.bindFramebuffer(e.FRAMEBUFFER,M.__webglFramebuffer);if(M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=e.createRenderbuffer(),nn(M.__webglDepthbuffer,A,!1);else{let te=A.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,oe=M.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,oe),e.framebufferRenderbuffer(e.FRAMEBUFFER,te,e.RENDERBUFFER,oe)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Mn(A,M,G){let ae=i.get(A);if(M!==void 0)Nt(ae.__webglFramebuffer,A,A.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0);if(G!==void 0)fn(A)}function B(A){let M=A.texture,G=i.get(A),ae=i.get(M);A.addEventListener("dispose",O),P(A);let te=A.textures,oe=A.isWebGLCubeRenderTarget===!0,me=te.length>1;if(!me){if(ae.__webglTexture===void 0)ae.__webglTexture=e.createTexture();ae.__version=M.version,a.memory.textures++}if(oe){G.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(M.mipmaps.length>0){G.__webglFramebuffer[Z]=[];for(let j=0;j<M.mipmaps.length;j++)G.__webglFramebuffer[Z][j]=e.createFramebuffer()}else G.__webglFramebuffer[Z]=e.createFramebuffer()}else{if(M.mipmaps.length>0){G.__webglFramebuffer=[];for(let Z=0;Z<M.mipmaps.length;Z++)G.__webglFramebuffer[Z]=e.createFramebuffer()}else G.__webglFramebuffer=e.createFramebuffer();if(me)for(let Z=0,j=te.length;Z<j;Z++){let he=i.get(te[Z]);if(he.__webglTexture===void 0)he.__webglTexture=e.createTexture(),a.memory.textures++}if(A.samples>0&&yt(A)===!1){G.__webglMultisampledFramebuffer=e.createFramebuffer(),G.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Z=0;Z<te.length;Z++){let j=te[Z];G.__webglColorRenderbuffer[Z]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,G.__webglColorRenderbuffer[Z]);let he=r.convert(j.format,j.colorSpace),Ie=r.convert(j.type),L=E(j.internalFormat,he,Ie,j.normalized,j.colorSpace,A.isXRRenderTarget===!0),K=se(A);e.renderbufferStorageMultisample(e.RENDERBUFFER,K,L,A.width,A.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+Z,e.RENDERBUFFER,G.__webglColorRenderbuffer[Z])}if(e.bindRenderbuffer(e.RENDERBUFFER,null),A.depthBuffer)G.__webglDepthRenderbuffer=e.createRenderbuffer(),nn(G.__webglDepthRenderbuffer,A,!0);n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(oe){n.bindTexture(e.TEXTURE_CUBE_MAP,ae.__webglTexture),Dt(e.TEXTURE_CUBE_MAP,M);for(let Z=0;Z<6;Z++)if(M.mipmaps.length>0)for(let j=0;j<M.mipmaps.length;j++)Nt(G.__webglFramebuffer[Z][j],A,M,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,j);else Nt(G.__webglFramebuffer[Z],A,M,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);if(w(M))b(e.TEXTURE_CUBE_MAP);else if(M.mipmaps.length>0)e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);n.unbindTexture()}else if(me){for(let Z=0,j=te.length;Z<j;Z++){let he=te[Z],Ie=i.get(he),L=e.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)L=A.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY;if(n.bindTexture(L,Ie.__webglTexture),Dt(L,he),Nt(G.__webglFramebuffer,A,he,e.COLOR_ATTACHMENT0+Z,L,0),w(he))b(L)}n.unbindTexture()}else{let Z=e.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)Z=A.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY;if(n.bindTexture(Z,ae.__webglTexture),Dt(Z,M),M.mipmaps.length>0)for(let j=0;j<M.mipmaps.length;j++)Nt(G.__webglFramebuffer[j],A,M,e.COLOR_ATTACHMENT0,Z,j);else Nt(G.__webglFramebuffer,A,M,e.COLOR_ATTACHMENT0,Z,0);if(w(M))b(Z);else if(M.mipmaps.length>0)e.texParameteri(Z,e.TEXTURE_MAX_LEVEL,M.mipmaps.length-1);n.unbindTexture()}if(A.depthBuffer)fn(A)}function jt(A){let M=A.textures;for(let G=0,ae=M.length;G<ae;G++){let te=M[G];if(w(te)&&te.mipmapsAutoUpdate===!0){let oe=T(A),me=i.get(te).__webglTexture;n.bindTexture(oe,me),b(oe),n.unbindTexture()}}}let Mt=[];function Yt(A){if(A.samples>0){if(yt(A)===!1){let{textures:M,width:G,height:ae}=A,te=e.COLOR_BUFFER_BIT,oe=A.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,me=i.get(A),Z=M.length>1;if(Z)for(let he=0;he<M.length;he++)n.bindFramebuffer(e.FRAMEBUFFER,me.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+he,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,me.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+he,e.TEXTURE_2D,null,0);if(n.bindFramebuffer(e.READ_FRAMEBUFFER,me.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0)n.bindFramebuffer(e.DRAW_FRAMEBUFFER,me.__webglFramebuffer[0]);else n.bindFramebuffer(e.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let he=0;he<M.length;he++){if(A.resolveDepthBuffer){if(A.depthBuffer)te|=e.DEPTH_BUFFER_BIT;if(A.stencilBuffer&&A.resolveStencilBuffer)te|=e.STENCIL_BUFFER_BIT}if(Z){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,me.__webglColorRenderbuffer[he]);let Ie=i.get(M[he]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Ie,0)}if(e.blitFramebuffer(0,0,G,ae,0,0,G,ae,te,e.NEAREST),l===!0){if(Mt.length=0,Mt.push(e.COLOR_ATTACHMENT0+he),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1)Mt.push(oe);e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Mt)}}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),Z)for(let he=0;he<M.length;he++){n.bindFramebuffer(e.FRAMEBUFFER,me.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+he,e.RENDERBUFFER,me.__webglColorRenderbuffer[he]);let Ie=i.get(M[he]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,me.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+he,e.TEXTURE_2D,Ie,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,me.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let M=A.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[M])}}}function se(A){return Math.min(s.maxSamples,A.samples)}function yt(A){let M=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function We(A){let M=a.render.frame;if(h.get(A)!==M)h.set(A,M),A.update()}function Ye(A,M){let{colorSpace:G,format:ae,type:te}=A;if(A.isCompressedTexture===!0||A.isVideoTexture===!0)return M;if(G!==zn&&G!==Ji)if(ot.getTransfer(G)===Ut){if(ae!==pi||te!==di)ze("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else $e("WebGLTextures: Unsupported texture color space:",G);return M}function pn(A){if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement)c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height;else if(typeof VideoFrame<"u"&&A instanceof VideoFrame)c.width=A.displayWidth,c.height=A.displayHeight;else c.width=A.width,c.height=A.height;return c}this.allocateTextureUnit=ee,this.resetTextureUnits=ne,this.getTextureUnits=Pe,this.setTextureUnits=Ce,this.setTexture2D=De,this.setTexture2DArray=Oe,this.setTexture3D=ke,this.setTextureCube=Ue,this.rebindTextures=Mn,this.setupRenderTarget=B,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=Yt,this.setupDepthRenderbuffer=fn,this.setupFrameBufferTexture=Nt,this.useMultisampledRTT=yt,this.dispose=W}function Gy(e,t){function n(i,s=Ji){let r,a=ot.getTransfer(s);if(i===di)return e.UNSIGNED_BYTE;if(i===Hc)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Gc)return e.UNSIGNED_SHORT_5_5_5_1;if(i===gf)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===_f)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===pf)return e.BYTE;if(i===mf)return e.SHORT;if(i===Da)return e.UNSIGNED_SHORT;if(i===kc)return e.INT;if(i===_s)return e.UNSIGNED_INT;if(i===fi)return e.FLOAT;if(i===Qn)return e.HALF_FLOAT;if(i===xf)return e.ALPHA;if(i===yf)return e.RGB;if(i===pi)return e.RGBA;if(i===qs)return e.DEPTH_COMPONENT;if(i===Ki)return e.DEPTH_STENCIL;if(i===vf)return e.RED;if(i===Vc)return e.RED_INTEGER;if(i===$s)return e.RG;if(i===Wc)return e.RG_INTEGER;if(i===Xc)return e.RGBA_INTEGER;if(i===tl||i===nl||i===il||i===sl)if(a===Ut)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===tl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===il)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===tl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===il)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===sl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===qc||i===$c||i===Yc||i===Zc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===qc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===$c)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Yc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Zc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Kc||i===Jc||i===jc||i===Qc||i===eh||i===rl||i===th)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Kc||i===Jc)return a===Ut?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===jc)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Qc)return r.COMPRESSED_R11_EAC;if(i===eh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===rl)return r.COMPRESSED_RG11_EAC;if(i===th)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===nh||i===ih||i===sh||i===rh||i===ah||i===oh||i===lh||i===ch||i===hh||i===uh||i===dh||i===fh||i===ph||i===mh)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===nh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ih)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===sh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===rh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ah)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===oh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===lh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===ch)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===hh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===uh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===dh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===fh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ph)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===mh)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===gh||i===_h||i===xh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===gh)return a===Ut?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===_h)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===xh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===yh||i===vh||i===al||i===Mh)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===yh)return r.COMPRESSED_RED_RGTC1_EXT;if(i===vh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===al)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Mh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(i===Xs)return e.UNSIGNED_INT_24_8;return e[i]!==void 0?e[i]:null}return{convert:n}}var Vy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class wp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new _l(e.texture);if(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)this.depthNear=e.depthNear,this.depthFar=e.depthFar;this.texture=n}}getMesh(e){if(this.texture!==null){if(this.mesh===null){let t=e.cameras[0].viewport,n=new gi({vertexShader:Vy,fragmentShader:Wy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new st(new Js(20,20),n)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ep extends Ai{constructor(e,t){super();let n=this,i=null,s=1,r=null,a="local-floor",o=1,l=null,c=null,h=null,u=null,d=null,f=null,_=typeof XRWebGLBinding<"u",x=new wp,p={},m=t.getContextAttributes(),v=null,w=null,b=[],T=[],E=new _e,g=null,y=null,P=new _n;P.viewport=new mt;let D=new _n;D.viewport=new mt;let C=[P,D],O=new tu,U=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ee){let le=b[ee];if(le===void 0)le=new ka,b[ee]=le;return le.getTargetRaySpace()},this.getControllerGrip=function(ee){let le=b[ee];if(le===void 0)le=new ka,b[ee]=le;return le.getGripSpace()},this.getHand=function(ee){let le=b[ee];if(le===void 0)le=new ka,b[ee]=le;return le.getHandSpace()};function W(ee){let le=T.indexOf(ee.inputSource);if(le===-1)return;let De=b[le];if(De!==void 0)De.update(ee.inputSource,ee.frame,l||r),De.dispatchEvent({type:ee.type,data:ee.inputSource})}function Q(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",Q),i.removeEventListener("inputsourceschange",z);for(let ee=0;ee<b.length;ee++){let le=T[ee];if(le===null)continue;T[ee]=null,b[ee].disconnect(le)}U=null,N=null,x.reset();for(let ee in p)delete p[ee];if(e.setRenderTarget(v),d=null,u=null,h=null,i=null,w=null,Ce.stop(),n.isPresenting=!1,e.setPixelRatio(g),e.setSize(E.width,E.height,!1),y!==null){let ee=y.camera;ee.fov=y.fov,ee.zoom=y.zoom,ee.updateProjectionMatrix(),y=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ee){if(s=ee,n.isPresenting===!0)ze("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ee){if(a=ee,n.isPresenting===!0)ze("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(ee){l=ee},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){if(h===null&&_)h=new XRWebGLBinding(i,t);return h},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(ee){if(i=ee,i!==null){if(v=e.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",Q),i.addEventListener("inputsourceschange",z),m.xrCompatible!==!0)await t.makeXRCompatible();if(g=e.getPixelRatio(),e.getSize(E),!(_&&("createProjectionLayer"in XRWebGLBinding.prototype))){let De={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(i,t,De),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),w=new ei(d.framebufferWidth,d.framebufferHeight,{format:pi,type:di,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let De=null,Oe=null,ke=null;if(m.depth)ke=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,De=m.stencil?Ki:qs,Oe=m.stencil?Xs:_s;let Ue={colorFormat:t.RGBA8,depthFormat:ke,scaleFactor:s};h=this.getBinding(),u=h.createProjectionLayer(Ue),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),w=new ei(u.textureWidth,u.textureHeight,{format:pi,type:di,depthTexture:new ys(u.textureWidth,u.textureHeight,Oe,void 0,void 0,void 0,void 0,void 0,void 0,De),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(o),l=null,r=await i.requestReferenceSpace(a),Ce.setContext(i),Ce.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function z(ee){for(let le=0;le<ee.removed.length;le++){let De=ee.removed[le],Oe=T.indexOf(De);if(Oe>=0)T[Oe]=null,b[Oe].disconnect(De)}for(let le=0;le<ee.added.length;le++){let De=ee.added[le],Oe=T.indexOf(De);if(Oe===-1){for(let Ue=0;Ue<b.length;Ue++)if(Ue>=T.length){T.push(De),Oe=Ue;break}else if(T[Ue]===null){T[Ue]=De,Oe=Ue;break}if(Oe===-1)break}let ke=b[Oe];if(ke)ke.connect(De)}}function ie(ee,le){if(le===null)ee.matrixWorld.copy(ee.matrix);else ee.matrixWorld.multiplyMatrices(le.matrixWorld,ee.matrix);ee.matrixWorldInverse.copy(ee.matrixWorld).invert()}this.updateCamera=function(ee){if(i===null)return;let{near:le,far:De}=ee;if(x.texture!==null){if(x.depthNear>0)le=x.depthNear;if(x.depthFar>0)De=x.depthFar}if(O.near=D.near=P.near=le,O.far=D.far=P.far=De,U!==O.near||N!==O.far)i.updateRenderState({depthNear:O.near,depthFar:O.far}),U=O.near,N=O.far;O.layers.mask=ee.layers.mask|6,P.layers.mask=O.layers.mask&-5,D.layers.mask=O.layers.mask&-3;let Oe=ee.parent,ke=O.cameras;ie(O,Oe);for(let Ue=0;Ue<ke.length;Ue++)ie(ke[Ue],Oe);if(O.projectionMatrix.copy(P.projectionMatrix),O.projectionMatrixInverse.copy(P.projectionMatrixInverse),y===null&&ee.isPerspectiveCamera)y={camera:ee,fov:ee.fov,zoom:ee.zoom};Y(ee,O,Oe)};function Y(ee,le,De){if(De===null)ee.matrix.copy(le.matrixWorld);else ee.matrix.copy(De.matrixWorld),ee.matrix.invert(),ee.matrix.multiply(le.matrixWorld);if(ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.updateMatrixWorld(!0),ee.projectionMatrix.copy(le.projectionMatrix),ee.projectionMatrixInverse.copy(le.projectionMatrixInverse),ee.isPerspectiveCamera)ee.fov=Hs*2*Math.atan(1/ee.projectionMatrix.elements[5]),ee.zoom=1}this.getCamera=function(){return O},this.getFoveation=function(){if(u===null&&d===null)return;return o},this.setFoveation=function(ee){if(o=ee,u!==null)u.fixedFoveation=ee;if(d!==null&&d.fixedFoveation!==void 0)d.fixedFoveation=ee},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(O)},this.getCameraTexture=function(ee){return p[ee]};let ne=null;function Pe(ee,le){if(c=le.getViewerPose(l||r),f=le,c!==null){let De=c.views;if(d!==null)e.setRenderTargetFramebuffer(w,d.framebuffer),e.setRenderTarget(w);let Oe=!1;if(De.length!==O.cameras.length)O.cameras.length=0,Oe=!0;for(let et=0;et<De.length;et++){let Ze=De[et],Dt=null;if(d!==null)Dt=d.getViewport(Ze);else{let kt=h.getViewSubImage(u,Ze);if(Dt=kt.viewport,et===0)e.setRenderTargetTextures(w,kt.colorTexture,kt.depthStencilTexture),e.setRenderTarget(w)}let ht=C[et];if(ht===void 0)ht=new _n,ht.layers.enable(et),ht.viewport=new mt,C[et]=ht;if(ht.matrix.fromArray(Ze.transform.matrix),ht.matrix.decompose(ht.position,ht.quaternion,ht.scale),ht.projectionMatrix.fromArray(Ze.projectionMatrix),ht.projectionMatrixInverse.copy(ht.projectionMatrix).invert(),ht.viewport.set(Dt.x,Dt.y,Dt.width,Dt.height),et===0)O.matrix.copy(ht.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale);if(Oe===!0)O.cameras.push(ht)}let ke=i.enabledFeatures;if(ke&&ke.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){h=n.getBinding();let et=h.getDepthInformation(De[0]);if(et&&et.isValid&&et.texture)x.init(et,i.renderState)}if(ke&&ke.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let et=0;et<De.length;et++){let Ze=De[et].camera;if(Ze){let Dt=p[Ze];if(!Dt)Dt=new _l,p[Ze]=Dt;let ht=h.getCameraImage(Ze);Dt.sourceTexture=ht}}}}for(let De=0;De<b.length;De++){let Oe=T[De],ke=b[De];if(Oe!==null&&ke!==void 0)ke.update(Oe,le,l||r)}if(ne)ne(ee,le);if(le.detectedPlanes)n.dispatchEvent({type:"planesdetected",data:le});f=null}let Ce=new lp;Ce.setAnimationLoop(Pe),this.setAnimationLoop=function(ee){ne=ee},this.dispose=function(){}}}var Xy=new Ae,Tp=new Ke;Tp.set(-1,0,0,0,1,0,0,0,1);function qy(e,t){function n(p,m){if(p.matrixAutoUpdate===!0)p.updateMatrix();m.value.copy(p.matrix)}function i(p,m){if(m.color.getRGB(p.fogColor.value,Xh(e)),m.isFog)p.fogNear.value=m.near,p.fogFar.value=m.far;else if(m.isFogExp2)p.fogDensity.value=m.density}function s(p,m,v,w,b){if(m.isNodeMaterial)m.uniformsNeedUpdate=!1;else if(m.isMeshBasicMaterial)r(p,m);else if(m.isMeshLambertMaterial){if(r(p,m),m.envMap)p.envMapIntensity.value=m.envMapIntensity}else if(m.isMeshToonMaterial)r(p,m),u(p,m);else if(m.isMeshPhongMaterial){if(r(p,m),h(p,m),m.envMap)p.envMapIntensity.value=m.envMapIntensity}else if(m.isMeshStandardMaterial){if(r(p,m),d(p,m),m.isMeshPhysicalMaterial)f(p,m,b)}else if(m.isMeshMatcapMaterial)r(p,m),_(p,m);else if(m.isMeshDepthMaterial)r(p,m);else if(m.isMeshDistanceMaterial)r(p,m),x(p,m);else if(m.isMeshNormalMaterial)r(p,m);else if(m.isLineBasicMaterial){if(a(p,m),m.isLineDashedMaterial)o(p,m)}else if(m.isPointsMaterial)l(p,m,v,w);else if(m.isSpriteMaterial)c(p,m);else if(m.isShadowMaterial)p.color.value.copy(m.color),p.opacity.value=m.opacity;else if(m.isShaderMaterial)m.uniformsNeedUpdate=!1}function r(p,m){if(p.opacity.value=m.opacity,m.color)p.diffuse.value.copy(m.color);if(m.emissive)p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity);if(m.map)p.map.value=m.map,n(m.map,p.mapTransform);if(m.alphaMap)p.alphaMap.value=m.alphaMap,n(m.alphaMap,p.alphaMapTransform);if(m.bumpMap){if(p.bumpMap.value=m.bumpMap,n(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===En)p.bumpScale.value*=-1}if(m.normalMap){if(p.normalMap.value=m.normalMap,n(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===En)p.normalScale.value.negate()}if(m.displacementMap)p.displacementMap.value=m.displacementMap,n(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias;if(m.emissiveMap)p.emissiveMap.value=m.emissiveMap,n(m.emissiveMap,p.emissiveMapTransform);if(m.specularMap)p.specularMap.value=m.specularMap,n(m.specularMap,p.specularMapTransform);if(m.alphaTest>0)p.alphaTest.value=m.alphaTest;let v=t.get(m),w=v.envMap,b=v.envMapRotation;if(w){if(p.envMap.value=w,p.envMapRotation.value.setFromMatrix4(Xy.makeRotationFromEuler(b)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1)p.envMapRotation.value.premultiply(Tp);p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio}if(m.lightMap)p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,n(m.lightMap,p.lightMapTransform);if(m.aoMap)p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,n(m.aoMap,p.aoMapTransform)}function a(p,m){if(p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map)p.map.value=m.map,n(m.map,p.mapTransform)}function o(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,v,w){if(p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*v,p.scale.value=w*0.5,m.map)p.map.value=m.map,n(m.map,p.uvTransform);if(m.alphaMap)p.alphaMap.value=m.alphaMap,n(m.alphaMap,p.alphaMapTransform);if(m.alphaTest>0)p.alphaTest.value=m.alphaTest}function c(p,m){if(p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map)p.map.value=m.map,n(m.map,p.mapTransform);if(m.alphaMap)p.alphaMap.value=m.alphaMap,n(m.alphaMap,p.alphaMapTransform);if(m.alphaTest>0)p.alphaTest.value=m.alphaTest}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,0.0001)}function u(p,m){if(m.gradientMap)p.gradientMap.value=m.gradientMap}function d(p,m){if(p.metalness.value=m.metalness,m.metalnessMap)p.metalnessMap.value=m.metalnessMap,n(m.metalnessMap,p.metalnessMapTransform);if(p.roughness.value=m.roughness,m.roughnessMap)p.roughnessMap.value=m.roughnessMap,n(m.roughnessMap,p.roughnessMapTransform);if(m.envMap)p.envMapIntensity.value=m.envMapIntensity}function f(p,m,v){if(p.ior.value=m.ior,m.diffuseRoughness>0){if(p.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap)p.diffuseRoughnessMap.value=m.diffuseRoughnessMap,n(m.diffuseRoughnessMap,p.diffuseRoughnessMapTransform)}if(m.sheen>0){if(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap)p.sheenColorMap.value=m.sheenColorMap,n(m.sheenColorMap,p.sheenColorMapTransform);if(m.sheenRoughnessMap)p.sheenRoughnessMap.value=m.sheenRoughnessMap,n(m.sheenRoughnessMap,p.sheenRoughnessMapTransform)}if(m.clearcoat>0){if(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap)p.clearcoatMap.value=m.clearcoatMap,n(m.clearcoatMap,p.clearcoatMapTransform);if(m.clearcoatRoughnessMap)p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,n(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform);if(m.clearcoatNormalMap){if(p.clearcoatNormalMap.value=m.clearcoatNormalMap,n(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===En)p.clearcoatNormalScale.value.negate()}}if(m.dispersion>0)p.dispersion.value=m.dispersion;if(m.retroreflectivity>0)p.retroreflectivity.value=m.retroreflectivity;if(m.iridescence>0){if(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap)p.iridescenceMap.value=m.iridescenceMap,n(m.iridescenceMap,p.iridescenceMapTransform);if(m.iridescenceThicknessMap)p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,n(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform)}if(m.transmission>0){if(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap)p.transmissionMap.value=m.transmissionMap,n(m.transmissionMap,p.transmissionMapTransform);if(p.thickness.value=m.thickness,m.thicknessMap)p.thicknessMap.value=m.thicknessMap,n(m.thicknessMap,p.thicknessMapTransform);p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)}if(m.anisotropy>0){if(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap)p.anisotropyMap.value=m.anisotropyMap,n(m.anisotropyMap,p.anisotropyMapTransform)}if(p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap)p.specularColorMap.value=m.specularColorMap,n(m.specularColorMap,p.specularColorMapTransform);if(m.specularIntensityMap)p.specularIntensityMap.value=m.specularIntensityMap,n(m.specularIntensityMap,p.specularIntensityMapTransform)}function _(p,m){if(m.matcap)p.matcap.value=m.matcap}function x(p,m){let v=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function $y(e,t,n,i){let s={},r={};function a(v,w){let b=w.program;i.uniformBlockBinding(v,b,s[v.id])}function o(v,w){let b=s[v.id];if(b===void 0)_(v),b=l(v),s[v.id]=b,v.addEventListener("dispose",p);let T=w.program;i.updateUBOMapping(v,T);let E=t.render.frame;if(r[v.id]!==E)c(v),r[v.id]=E}function l(v){let w=e.createBuffer(),b=v.__size,T=v.usage;return e.bindBuffer(e.UNIFORM_BUFFER,w),e.bufferData(e.UNIFORM_BUFFER,b,T),e.bindBuffer(e.UNIFORM_BUFFER,null),w}function c(v){let w=s[v.id],b=v.uniforms,T=v.__cache;e.bindBuffer(e.UNIFORM_BUFFER,w);for(let E=0,g=b.length;E<g;E++){let y=b[E];if(Array.isArray(y))for(let P=0,D=y.length;P<D;P++)h(y[P],E,P,T);else h(y,E,0,T)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function h(v,w,b,T){if(d(v,w,b,T)===!0){let{__offset:E,value:g}=v;if(Array.isArray(g)){let y=0;for(let P=0;P<g.length;P++){let D=g[P],C=x(D,!0);u(D,v.__data,y),y+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,v.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,E,v.__data)}}function u(v,w,b){if(typeof v==="number"||typeof v==="boolean")w[b]=v;else if(v.isMatrix3)w[b]=v.elements[0],w[b+1]=v.elements[1],w[b+2]=v.elements[2],w[b+3]=0,w[b+4]=v.elements[3],w[b+5]=v.elements[4],w[b+6]=v.elements[5],w[b+7]=0,w[b+8]=v.elements[6],w[b+9]=v.elements[7],w[b+10]=v.elements[8],w[b+11]=0;else if(ArrayBuffer.isView(v))w.set(v.subarray(0,w.length-b),b);else v.toArray(w,b)}function d(v,w,b,T){let E=v.value,g=w+"_"+b;if(Array.isArray(E)){if(T[g]===void 0)T[g]=[];let y=T[g],P=!1;for(let D=0;D<E.length;D++)if(f(E[D],y,D)===!0)P=!0;return P}return f(E,T,g)}function f(v,w,b){if(w[b]===void 0){if(typeof v==="number"||typeof v==="boolean")w[b]=v;else if(ArrayBuffer.isView(v))w[b]=v.slice();else w[b]=v.clone();return!0}else{let T=w[b];if(typeof v==="number"||typeof v==="boolean"){if(T!==v)return w[b]=v,!0}else if(ArrayBuffer.isView(v))return!0;else if(T.equals(v)===!1)return T.copy(v),!0}return!1}function _(v){let w=v.uniforms,b=0,T=16;for(let g=0,y=w.length;g<y;g++){let P=Array.isArray(w[g])?w[g]:[w[g]];for(let D=0,C=P.length;D<C;D++){let O=P[D],U=Array.isArray(O.value)?O.value:[O.value],N=Array.isArray(w[g])||Array.isArray(O.value),W=b;for(let z=0,ie=U.length;z<ie;z++){let Y=U[z],ne=x(Y,N),Pe=b%T,Ce=Pe%ne.boundary,ee=Pe+Ce;if(b+=Ce,ee!==0&&T-ee<ne.storage)b+=T-ee;if(z===0)W=b;b+=ne.storage}let Q=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new Q((b-W)/Float32Array.BYTES_PER_ELEMENT),O.__offset=W}}let E=b%T;if(E>0)b+=T-E;return v.__size=b,v.__cache={},this}function x(v,w){let b={boundary:0,storage:0};if(typeof v==="number"||typeof v==="boolean")b.boundary=4,b.storage=4;else if(v.isVector2)b.boundary=8,b.storage=8;else if(v.isVector3||v.isColor)b.boundary=16,b.storage=12;else if(v.isVector4)b.boundary=16,b.storage=16;else if(v.isMatrix3)b.boundary=16,b.storage=48;else if(v.isMatrix4)b.boundary=16,b.storage=64;else if(v.isTexture)ze("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(v))b.boundary=16,b.storage=v.byteLength;else ze("WebGLRenderer: Unsupported uniform value type.",v);if(w===!0)b.boundary=16,b.storage=Math.ceil(b.storage/16)*16;return b}function p(v){let w=v.target;w.removeEventListener("dispose",p),e.deleteBuffer(s[w.id]),delete s[w.id],delete r[w.id]}function m(){for(let v in s)e.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:m}}var Yy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ii=null;function Zy(){if(Ii===null)Ii=new Qi(Yy,16,16,$s,Qn),Ii.name="DFG_LUT",Ii.minFilter=an,Ii.magFilter=an,Ii.wrapS=Lr,Ii.wrapT=Lr,Ii.generateMipmaps=!1,Ii.needsUpdate=!0;return Ii}class cu{constructor(e={}){let{canvas:t=Af(),context:n=null,depth:i=!0,stencil:s=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:d=di}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;let _=d,x=new Set([Xc,Wc,Vc]),p=new Set([di,_s,Da,Xs,Hc,Gc]),m=new Uint32Array(4),v=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,T=null,E=[],g=[],y=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,D=!1,C=null,O=null,U=null,N=null;this._outputColorSpace=xs;let W=0,Q=0,z=null,ie=-1,Y=null,ne=new mt,Pe=new mt,Ce=null,ee=new Re(0),le=0,De=t.width,Oe=t.height,ke=1,Ue=null,pt=null,et=new mt(0,0,De,Oe),Ze=new mt(0,0,De,Oe),Dt=!1,ht=new Gs,kt=new hl,$t=!1,on=!1,Un=new Ae,Nt=new I,nn=new mt,dn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},fn=!1;function Mn(){return z===null?ke:1}let B=n;function jt(S,F){return t.getContext(S,F)}let Mt,Yt,se,yt,We,Ye,pn,A,M,G,ae,te,oe,me,Z,j,he,Ie,L,K,re,ue,Me;try{let S={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:o,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:h};if("setAttribute"in t)t.setAttribute("data-engine",`three.js r${Od}`);if(t.addEventListener("webglcontextlost",fe,!1),t.addEventListener("webglcontextrestored",je,!1),t.addEventListener("webglcontextcreationerror",Fe,!1),B===null){if(B=jt("webgl2",S),B===null)if(jt("webgl2"))throw Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw Error("THREE.WebGLRenderer: Error creating WebGL context.")}ve()}catch(S){throw t.removeEventListener("webglcontextlost",fe,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Fe,!1),$e("WebGLRenderer: "+S.message),S}function ve(){if(Mt=new a1(B),Mt.init(),re=new Gy(B,Mt),Yt=new Zx(B,Mt,e,re),se=new ky(B,Mt),Yt.reversedDepthBuffer&&u)se.buffers.depth.setReversed(!0);O=B.createFramebuffer(),U=B.createFramebuffer(),N=B.createFramebuffer(),yt=new c1(B),We=new Ty,Ye=new Hy(B,Mt,se,We,Yt,re,yt),pn=new r1(P),A=new lg(B),ue=new $x(B,A),M=new o1(B,A,yt,ue),G=new u1(B,M,A,ue,yt),Ie=new h1(B,Yt,Ye),Z=new Kx(We),ae=new Ey(P,pn,Mt,Yt,ue,Z),te=new qy(P,We),oe=new Ry,me=new Ny(Mt),he=new qx(P,pn,se,G,f,o),j=new zy(P,G,Yt),Me=new $y(B,yt,Yt,se),L=new Yx(B,Mt,yt),K=new l1(B,Mt,yt),yt.programs=ae.programs,P.capabilities=Yt,P.extensions=Mt,P.properties=We,P.renderLists=oe,P.shadowMap=j,P.state=se,P.info=yt}if(_!==di)y=new f1(_,t.width,t.height,a,i,s);let Se=new Ep(P,B);this.xr=Se,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let S=Mt.get("WEBGL_lose_context");if(S)S.loseContext()},this.forceContextRestore=function(){let S=Mt.get("WEBGL_lose_context");if(S)S.restoreContext()},this.getPixelRatio=function(){return ke},this.setPixelRatio=function(S){if(S===void 0||S===ke)return;ke=S,this.setSize(De,Oe,!1)},this.getSize=function(S){return S.set(De,Oe)},this.setSize=function(S,F,X=!0){if(Se.isPresenting){ze("WebGLRenderer: Can't change size while VR device is presenting.");return}if(De=S,Oe=F,t.width=Math.floor(S*ke),t.height=Math.floor(F*ke),X===!0)t.style.width=S+"px",t.style.height=F+"px";if(y!==null)y.setSize(t.width,t.height);this.setViewport(0,0,S,F)},this.getDrawingBufferSize=function(S){return S.set(De*ke,Oe*ke).floor()},this.setDrawingBufferSize=function(S,F,X){if(De=S,Oe=F,ke=X,t.width=Math.floor(S*X),t.height=Math.floor(F*X),y!==null)y.setSize(t.width,t.height);this.setViewport(0,0,S,F)},this.setEffects=function(S){if(_===di){$e("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let F=0;F<S.length;F++)if(S[F].isOutputPass===!0){ze("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}y.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ne)},this.getViewport=function(S){return S.copy(et)},this.setViewport=function(S,F,X,k){if(S.isVector4)et.set(S.x,S.y,S.z,S.w);else et.set(S,F,X,k);se.viewport(ne.copy(et).multiplyScalar(Mn()).round())},this.getScissor=function(S){return S.copy(Ze)},this.setScissor=function(S,F,X,k){if(S.isVector4)Ze.set(S.x,S.y,S.z,S.w);else Ze.set(S,F,X,k);se.scissor(Pe.copy(Ze).multiplyScalar(Mn()).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(S){se.setScissorTest(Dt=S)},this.setOpaqueSort=function(S){Ue=S},this.setTransparentSort=function(S){pt=S},this.getClearColor=function(S){return S.copy(he.getClearColor())},this.setClearColor=function(){he.setClearColor(...arguments)},this.getClearAlpha=function(){return he.getClearAlpha()},this.setClearAlpha=function(){he.setClearAlpha(...arguments)},this.clear=function(S=!0,F=!0,X=!0){let k=0;if(S){let V=!1;if(z!==null){let xe=z.texture.format;V=x.has(xe)}if(V){let xe=z.texture.type,Ee=p.has(xe),ge=he.getClearColor(),be=he.getClearAlpha(),He=ge.r,qe=ge.g,ut=ge.b;if(Ee)m[0]=He,m[1]=qe,m[2]=ut,m[3]=be,B.clearBufferuiv(B.COLOR,0,m);else v[0]=He,v[1]=qe,v[2]=ut,v[3]=be,B.clearBufferiv(B.COLOR,0,v)}else k|=B.COLOR_BUFFER_BIT}if(F)k|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(X)k|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(k!==0)B.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),C=S},this.dispose=function(){if(t.removeEventListener("webglcontextlost",fe,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Fe,!1),y!==null)y.dispose();he.dispose(),oe.dispose(),me.dispose(),Ye.dispose(),We.dispose(),pn.dispose(),G.dispose(),M.dispose(),ue.dispose(),Me.dispose(),ae.dispose(),Se.dispose(),Se.removeEventListener("sessionstart",Ps),Se.removeEventListener("sessionend",uo),_i.stop()};function fe(S){S.preventDefault(),Ta("WebGLRenderer: Context Lost."),D=!0}function je(){Ta("WebGLRenderer: Context Restored."),D=!1;let S=yt.autoReset,F=j.enabled,X=j.autoUpdate,k=j.needsUpdate,V=j.type;ve(),yt.autoReset=S,j.enabled=F,j.autoUpdate=X,j.needsUpdate=k,j.type=V}function Fe(S){$e("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function ye(S){let F=S.target;F.removeEventListener("dispose",ye),it(F)}function it(S){Zt(S),We.remove(S)}function Zt(S){let F=We.get(S).programs;if(F!==void 0){if(F.forEach(function(X){ae.releaseProgram(X)}),S.isShaderMaterial||S.isNodeMaterial)ae.releaseShaderCache(S)}}this.renderBufferDirect=function(S,F,X,k,V,xe){if(F===null)F=dn;let Ee=V.isMesh&&V.matrixWorld.determinantAffine()<0,ge=go(S,F,X,k,V);se.setMaterial(k,Ee);let be=X.index,He=1;if(k.wireframe===!0){if(be=M.getWireframeAttribute(X),be===void 0)return;He=2}let qe=X.drawRange,ut=X.attributes.position,Le=qe.start*He,Je=(qe.start+qe.count)*He;if(xe!==null)Le=Math.max(Le,xe.start*He),Je=Math.min(Je,(xe.start+xe.count)*He);if(be!==null)Le=Math.max(Le,0),Je=Math.min(Je,be.count);else if(ut!==void 0&&ut!==null)Le=Math.max(Le,0),Je=Math.min(Je,ut.count);let Lt=Je-Le;if(Lt<0||Lt===1/0)return;ue.setup(V,k,ge,X,be);let Ct,vt=L;if(be!==null)Ct=A.get(be),vt=K,vt.setIndex(Ct);if(V.isMesh)if(k.wireframe===!0)se.setLineWidth(k.wireframeLinewidth*Mn()),vt.setMode(B.LINES);else vt.setMode(B.TRIANGLES);else if(V.isLine){let mn=k.linewidth;if(mn===void 0)mn=1;if(se.setLineWidth(mn*Mn()),V.isLineSegments)vt.setMode(B.LINES);else if(V.isLineLoop)vt.setMode(B.LINE_LOOP);else vt.setMode(B.LINE_STRIP)}else if(V.isPoints)vt.setMode(B.POINTS);else if(V.isSprite)vt.setMode(B.TRIANGLES);if(V.isBatchedMesh)if(!Mt.get("WEBGL_multi_draw")){let{_multiDrawStarts:mn,_multiDrawCounts:Ne,_multiDrawCount:Qt}=V,at=be?A.get(be).bytesPerElement:1,si=We.get(k).currentProgram.getUniforms();for(let Kt=0;Kt<Qt;Kt++)si.setValue(B,"_gl_DrawID",Kt),vt.render(mn[Kt]/at,Ne[Kt])}else vt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)vt.renderInstances(Le,Lt,V.count);else if(X.isInstancedBufferGeometry){let mn=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ne=Math.min(X.instanceCount,mn);vt.renderInstances(Le,Lt,Ne)}else vt.render(Le,Lt)};function Rn(S,F,X,k){if(C!==null&&S.isNodeMaterial)C.setObject(k,S);if($t===!0)Z.setState(S,X,!1);if(S.transparent===!0&&S.side===xt&&S.forceSinglePass===!1)S.side=En,S.needsUpdate=!0,Fi(S,F,k),S.side=wi,S.needsUpdate=!0,Fi(S,F,k),S.side=xt;else Fi(S,F,k)}this.compile=function(S,F,X=null){if(X===null)X=S;if(C!==null)C.renderStart(S,F,X);if(T=me.get(X),T.init(F),g.push(T),X.traverseVisible(function(V){if(V.isLight&&V.layers.test(F.layers)){if(T.pushLight(V),V.castShadow)T.pushShadow(V)}}),S!==X)S.traverseVisible(function(V){if(V.isLight&&V.layers.test(F.layers)){if(T.pushLight(V),V.castShadow)T.pushShadow(V)}});if(T.setupLights(),C!==null)C.updateLights(T.state.lightsArray);if(on=this.localClippingEnabled,$t=Z.init(this.clippingPlanes,on),$t===!0)Z.setGlobalState(this.clippingPlanes,F);if(C!==null)j.render(T.state.shadowsArray,X,F);let k=new Set;if(S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let xe=V.material;if(xe)if(Array.isArray(xe))for(let Ee=0;Ee<xe.length;Ee++){let ge=xe[Ee];Rn(ge,X,F,V),k.add(ge)}else Rn(xe,X,F,V),k.add(xe)}),T=g.pop(),C!==null)C.renderEnd();return k},this.compileAsync=function(S,F,X=null){let k=this.compile(S,F,X);return new Promise((V)=>{function xe(){if(k.forEach(function(Ee){let be=We.get(Ee).currentProgram;if(be===void 0||be.isReady())k.delete(Ee)}),k.size===0){V(S);return}setTimeout(xe,10)}if(Mt.get("KHR_parallel_shader_compile")!==null)xe();else setTimeout(xe,10)})};let ra=null;function Zl(S){if(ra)ra(S)}function Ps(){_i.stop()}function uo(){_i.start()}let _i=new lp;if(_i.setAnimationLoop(Zl),typeof self<"u")_i.setContext(self);this.setAnimationLoop=function(S){ra=S,Se.setAnimationLoop(S),S===null?_i.stop():_i.start()},Se.addEventListener("sessionstart",Ps),Se.addEventListener("sessionend",uo),this.render=function(S,F){if(F!==void 0&&F.isCamera!==!0){$e("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(C!==null)C.renderStart(S,F);let X=Se.enabled===!0&&Se.isPresenting===!0,k=y!==null&&(z===null||X)&&y.begin(P,z);if(S.matrixWorldAutoUpdate===!0)S.updateMatrixWorld();if(F.parent===null&&F.matrixWorldAutoUpdate===!0)F.updateMatrixWorld();if(Se.enabled===!0&&Se.isPresenting===!0&&(y===null||y.isCompositing()===!1)){if(Se.cameraAutoUpdate===!0)Se.updateCamera(F);F=Se.getCamera()}if(S.isScene===!0)S.onBeforeRender(P,S,F,z);if(T=me.get(S,g.length),T.init(F),T.state.textureUnits=Ye.getTextureUnits(),g.push(T),Un.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera)kt.setFromArrayCamera(F);else ht.setFromProjectionMatrix(Un,Ih,F.reversedDepth);if(on=this.localClippingEnabled,$t=Z.init(this.clippingPlanes,on),b=oe.get(S,E.length),b.init(),E.push(b),this.info.render.frame++,Se.enabled===!0&&Se.isPresenting===!0){let Ee=P.xr.getDepthSensingMesh();if(Ee!==null)lr(Ee,F,-1/0,P.sortObjects)}if(lr(S,F,0,P.sortObjects),b.finish(),C!==null)C.updateLights(T.state.lightsArray);if(P.sortObjects===!0)b.sort(Ue,pt);if(fn=Se.enabled===!1||Se.isPresenting===!1||Se.hasDepthSensing()===!1,fn)he.addToRenderList(b,S);if(this.info.autoReset===!0)this.info.reset();if($t===!0)Z.beginShadows();let V=T.state.shadowsArray;if(j.render(V,S,F),$t===!0)Z.endShadows();if((k&&y.hasRenderPass())===!1){let{opaque:Ee,transmissive:ge}=b;if(T.setupLights(),F.isArrayCamera){let be=F.cameras;if(ge.length>0)for(let He=0,qe=be.length;He<qe;He++){let ut=be[He];po(Ee,ge,S,ut)}if(fn)he.render(S);for(let He=0,qe=be.length;He<qe;He++){let ut=be[He];fo(b,S,ut,ut.viewport)}}else{if(ge.length>0)po(Ee,ge,S,F);if(fn)he.render(S);fo(b,S,F)}}if(z!==null&&Q===0)Ye.updateMultisampleRenderTarget(z),Ye.updateRenderTargetMipmap(z);if(k)y.end(P);if(S.isScene===!0)S.onAfterRender(P,S,F);if(ue.resetDefaultState(),ie=-1,Y=null,g.pop(),g.length>0){if(T=g[g.length-1],Ye.setTextureUnits(T.state.textureUnits),$t===!0)Z.setGlobalState(P.clippingPlanes,T.state.camera)}else T=null;if(E.pop(),E.length>0)b=E[E.length-1];else b=null;if(C!==null)C.renderEnd()};function lr(S,F,X,k){if(S.visible===!1)return;if(S.layers.test(F.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD){if(S.autoUpdate===!0)S.update(F)}else if(S.isLight){if(T.pushLight(S),S.castShadow)T.pushShadow(S)}else if(S.isSprite){let Ee=F.isArrayCamera?kt:ht;if(!S.frustumCulled||S.intersectsFrustum(Ee)){if(k)nn.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Un);let ge=G.update(S),be=S.material;if(be.visible)b.push(S,ge,be,X,nn.z,null,F)}}else if(S.isMesh||S.isLine||S.isPoints){let Ee=F.isArrayCamera?kt:ht;if(!S.frustumCulled||S.intersectsFrustum(Ee)){let ge=G.update(S),be=S.material;if(k){if(S.boundingSphere!==void 0){if(S.boundingSphere===null)S.computeBoundingSphere();nn.copy(S.boundingSphere.center)}else{if(ge.boundingSphere===null)ge.computeBoundingSphere();nn.copy(ge.boundingSphere.center)}nn.applyMatrix4(S.matrixWorld).applyMatrix4(Un)}if(Array.isArray(be)){let He=ge.groups;for(let qe=0,ut=He.length;qe<ut;qe++){let Le=He[qe],Je=be[Le.materialIndex];if(Je&&Je.visible)b.push(S,ge,Je,X,nn.z,Le,F)}}else if(be.visible)b.push(S,ge,be,X,nn.z,null,F)}}}let xe=S.children;for(let Ee=0,ge=xe.length;Ee<ge;Ee++)lr(xe[Ee],F,X,k)}function fo(S,F,X,k){let{opaque:V,transmissive:xe,transparent:Ee}=S;if(T.setupLightsView(X),$t===!0)Z.setGlobalState(P.clippingPlanes,X);if(k)se.viewport(ne.copy(k));if(V.length>0)Ls(V,F,X);if(xe.length>0)Ls(xe,F,X);if(Ee.length>0)Ls(Ee,F,X);se.buffers.depth.setTest(!0),se.buffers.depth.setMask(!0),se.buffers.color.setMask(!0),se.setPolygonOffset(!1)}function po(S,F,X,k){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[k.id]===void 0){let Le=Mt.has("EXT_color_buffer_half_float")||Mt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[k.id]=new ei(1,1,{generateMipmaps:!0,type:Le?Qn:di,minFilter:ui,samples:Math.max(4,Yt.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ot.workingColorSpace})}let xe=T.state.transmissionRenderTarget[k.id],Ee=k.viewport||ne;xe.setSize(Ee.z*P.transmissionResolutionScale,Ee.w*P.transmissionResolutionScale);let ge=P.getRenderTarget(),be=P.getActiveCubeFace(),He=P.getActiveMipmapLevel();if(P.setRenderTarget(xe),P.getClearColor(ee),le=P.getClearAlpha(),le<1)P.setClearColor(16777215,0.5);if(P.clear(),fn)he.render(X);let qe=P.toneMapping;P.toneMapping=Ei;let ut=k.viewport;if(k.viewport!==void 0)k.viewport=void 0;if(T.setupLightsView(k),$t===!0)Z.setGlobalState(P.clippingPlanes,k);if(Ls(S,X,k),Ye.updateMultisampleRenderTarget(xe),Ye.updateRenderTargetMipmap(xe),Mt.has("WEBGL_multisampled_render_to_texture")===!1){let Le=!1;for(let Je=0,Lt=F.length;Je<Lt;Je++){let Ct=F[Je],{object:vt,geometry:mn,material:Ne,group:Qt}=Ct;if(Ne.side===xt&&vt.layers.test(k.layers)){let at=Ne.side;Ne.side=En,Ne.needsUpdate=!0,aa(vt,X,k,mn,Ne,Qt),Ne.side=at,Ne.needsUpdate=!0,Le=!0}}if(Le===!0)Ye.updateMultisampleRenderTarget(xe),Ye.updateRenderTargetMipmap(xe)}if(P.setRenderTarget(ge,be,He),P.setClearColor(ee,le),ut!==void 0)k.viewport=ut;P.toneMapping=qe}function Ls(S,F,X){let k=F.isScene===!0?F.overrideMaterial:null;for(let V=0,xe=S.length;V<xe;V++){let Ee=S[V],{object:ge,geometry:be,group:He}=Ee,qe=Ee.material;if(qe.allowOverride===!0&&k!==null)qe=k;if(ge.layers.test(X.layers))aa(ge,F,X,be,qe,He)}}function aa(S,F,X,k,V,xe){if(C!==null&&V.isNodeMaterial)C.setObject(S,V);if(S.onBeforeRender(P,F,X,k,V,xe),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(P,F,X,k,S,xe),V.transparent===!0&&V.side===xt&&V.forceSinglePass===!1)V.side=En,V.needsUpdate=!0,P.renderBufferDirect(X,F,k,V,S,xe),V.side=wi,V.needsUpdate=!0,P.renderBufferDirect(X,F,k,V,S,xe),V.side=xt;else P.renderBufferDirect(X,F,k,V,S,xe);S.onAfterRender(P,F,X,k,V,xe)}function Pn(S){let F=0;for(let X of S)if(X.texture!==null)F++;return F}function Fi(S,F,X){if(F.isScene!==!0)F=dn;let k=We.get(S),V=T.state.lights,xe=T.state.shadowsArray,Ee=V.state.version,ge=ae.getParameters(S,V.state,xe,F,X,T.state.lightProbeGridArray),be=ae.getProgramCacheKey(ge),He=k.programs;k.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?F.environment:null,k.fog=F.fog;let qe=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;if(k.envMap=pn.get(S.envMap||k.environment,qe),k.envMapRotation=k.environment!==null&&S.envMap===null?F.environmentRotation:S.envMapRotation,He===void 0)S.addEventListener("dispose",ye),He=new Map,k.programs=He,k.programVariants=new Map;let ut=He.get(be);if(ut!==void 0){if(k.currentProgram===ut&&k.lightsStateVersion===Ee)return $n(S,ge),ut}else{if(ge.uniforms=ae.getUniforms(S),C!==null&&S.isNodeMaterial)C.build(S,X,ge);S.onBeforeCompile(ge,P),ut=ae.acquireProgram(ge,be),He.set(be,ut),k.uniforms=ge.uniforms}let Le=k.uniforms;if(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)Le.clippingPlanes=Z.uniform;if($n(S,ge),k.needsLights=_o(S),k.lightsStateVersion=Ee,k.needsLights)Le.ambientLightColor.value=V.state.ambient,Le.sunLights.value=V.state.sun,Le.sunLightShadows.value=V.state.sunShadow,Le.directionalLights.value=V.state.directional,Le.directionalLightShadows.value=V.state.directionalShadow,Le.spotLights.value=V.state.spot,Le.spotLightShadows.value=V.state.spotShadow,Le.rectAreaLights.value=V.state.rectArea,Le.ltc_1.value=V.state.rectAreaLTC1,Le.ltc_2.value=V.state.rectAreaLTC2,Le.pointLights.value=V.state.point,Le.pointLightShadows.value=V.state.pointShadow,Le.hemisphereLights.value=V.state.hemi,Le.sunShadowMatrix.value=V.state.sunShadowMatrix,Le.sunShadowCascade.value=V.state.sunShadowCascade,Le.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Le.spotLightMatrix.value=V.state.spotLightMatrix,Le.spotLightMap.value=V.state.spotLightMap,Le.pointShadowMatrix.value=V.state.pointShadowMatrix;return k.numLightProbeGrids=Pn(T.state.lightProbeGridArray),k.currentProgram=ut,k.uniformsList=null,ut}function mo(S,F,X,k,V){let xe=We.get(S),Ee=xe.currentProgram.id+","+k+","+V,ge=xe.programVariants.get(Ee);if(ge===void 0)ge=Fi(S,F,X),xe.programVariants.set(Ee,ge);else xe.currentProgram=ge,xe.uniformsList=null,xe.outputColorSpace=k,xe.toneMapping=V;return ge}function Ds(S){if(S.uniformsList===null){let F=S.currentProgram.getUniforms();S.uniformsList=to.seqWithValue(F.seq,S.uniforms)}return S.uniformsList}function $n(S,F){let X=We.get(S);X.outputColorSpace=F.outputColorSpace,X.batching=F.batching,X.batchingColor=F.batchingColor,X.instancing=F.instancing,X.instancingColor=F.instancingColor,X.instancingMorph=F.instancingMorph,X.skinning=F.skinning,X.morphTargets=F.morphTargets,X.morphNormals=F.morphNormals,X.morphColors=F.morphColors,X.morphTargetsCount=F.morphTargetsCount,X.numClippingPlanes=F.numClippingPlanes,X.numIntersection=F.numClipIntersection,X.vertexAlphas=F.vertexAlphas,X.vertexTangents=F.vertexTangents,X.toneMapping=F.toneMapping}function go(S,F,X,k,V){if(F.isScene!==!0)F=dn;Ye.resetTextureUnits();let xe=F.fog,Ee=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?F.environment:null,ge=z===null?P.outputColorSpace:z.isXRRenderTarget===!0?z.texture.colorSpace:ot.workingColorSpace,be=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,He=pn.get(k.envMap||Ee,be),qe=k.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,ut=!!X.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Le=!!X.morphAttributes.position,Je=!!X.morphAttributes.normal,Lt=!!X.morphAttributes.color,Ct=Ei;if(k.toneMapped){if(z===null||z.isXRRenderTarget===!0)Ct=P.toneMapping}let vt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,mn=vt!==void 0?vt.length:0,Ne=We.get(k),Qt=T.state.lights;if($t===!0){if(on===!0||S!==Y){let Et=S===Y&&k.id===ie;Z.setState(k,S,Et)}}let at=!1,si=!1;if(k.version===Ne.__version){if(Ne.needsLights&&Ne.lightsStateVersion!==Qt.state.version)at=!0;else if(V.isBatchedMesh&&Ne.batching===!1)at=!0;else if(!V.isBatchedMesh&&Ne.batching===!0)at=!0;else if(V.isBatchedMesh&&Ne.batchingColor===!0&&V._colorsTexture===null)at=!0;else if(V.isBatchedMesh&&Ne.batchingColor===!1&&V._colorsTexture!==null)at=!0;else if(V.isInstancedMesh&&Ne.instancing===!1)at=!0;else if(!V.isInstancedMesh&&Ne.instancing===!0)at=!0;else if(V.isSkinnedMesh&&Ne.skinning===!1)at=!0;else if(!V.isSkinnedMesh&&Ne.skinning===!0)at=!0;else if(V.isInstancedMesh&&Ne.instancingColor===!0&&V.instanceColor===null)at=!0;else if(V.isInstancedMesh&&Ne.instancingColor===!1&&V.instanceColor!==null)at=!0;else if(V.isInstancedMesh&&Ne.instancingMorph===!0&&V.morphTexture===null)at=!0;else if(V.isInstancedMesh&&Ne.instancingMorph===!1&&V.morphTexture!==null)at=!0;else if(Ne.envMap!==He)at=!0;else if(k.fog===!0&&Ne.fog!==xe)at=!0;else if(Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==Z.numPlanes||Ne.numIntersection!==Z.numIntersection))at=!0;else if(Ne.vertexAlphas!==qe)at=!0;else if(Ne.vertexTangents!==ut)at=!0;else if(Ne.morphTargets!==Le)at=!0;else if(Ne.morphNormals!==Je)at=!0;else if(Ne.morphColors!==Lt)at=!0;else if(Ne.morphTargetsCount!==mn)at=!0;else if(Ne.numLightProbeGrids!==Pn(T.state.lightProbeGridArray))at=!0;else if(Ne.outputColorSpace!==ge||Ne.toneMapping!==Ct)si=!0}else at=!0,Ne.__version=k.version;let Kt=Ne.currentProgram;if(at===!0||si===!0){if(Kt=si===!0?mo(k,F,V,ge,Ct):Fi(k,F,V),C&&k.isNodeMaterial)C.onUpdateProgram(k,Kt,Ne)}let ls=!1,ri=!1,Oi=!1,dt=Kt.getUniforms(),Jt=Ne.uniforms;if(se.useProgram(Kt.program))ls=!0,ri=!0,Oi=!0;if(k.id!==ie)ie=k.id,ri=!0;if(ls||Y!==S){if(se.buffers.depth.getReversed()&&S.reversedDepth!==!0)S._reversedDepth=!0,S.updateProjectionMatrix();dt.setValue(B,"projectionMatrix",S.projectionMatrix),dt.setValue(B,"viewMatrix",S.matrixWorldInverse);let Ht=dt.map.cameraPosition;if(Ht!==void 0)Ht.setValue(B,Nt.setFromMatrixPosition(S.matrixWorld));if(Yt.logarithmicDepthBuffer)dt.setValue(B,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2));if(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)dt.setValue(B,"isOrthographic",S.isOrthographicCamera===!0);if(Y!==S)Y=S,ri=!0,Oi=!0}if(Ne.needsLights){if(Qt.state.sunShadowMap.length>0)dt.setValue(B,"sunShadowMap",Qt.state.sunShadowMap,Ye);if(Qt.state.directionalShadowMap.length>0)dt.setValue(B,"directionalShadowMap",Qt.state.directionalShadowMap,Ye);if(Qt.state.spotShadowMap.length>0)dt.setValue(B,"spotShadowMap",Qt.state.spotShadowMap,Ye);if(Qt.state.pointShadowMap.length>0)dt.setValue(B,"pointShadowMap",Qt.state.pointShadowMap,Ye)}if(V.isSkinnedMesh){dt.setOptional(B,V,"bindMatrix"),dt.setOptional(B,V,"bindMatrixInverse");let Et=V.skeleton;if(Et){if(Et.boneTexture===null)Et.computeBoneTexture();dt.setValue(B,"boneTexture",Et.boneTexture,Ye)}}if(V.isBatchedMesh){if(dt.setOptional(B,V,"batchingTexture"),dt.setValue(B,"batchingTexture",V._matricesTexture,Ye),dt.setOptional(B,V,"batchingIdTexture"),dt.setValue(B,"batchingIdTexture",V._indirectTexture,Ye),dt.setOptional(B,V,"batchingColorTexture"),V._colorsTexture!==null)dt.setValue(B,"batchingColorTexture",V._colorsTexture,Ye)}let Ln=X.morphAttributes;if(Ln.position!==void 0||Ln.normal!==void 0||Ln.color!==void 0)Ie.update(V,X,Kt);if(ri||Ne.receiveShadow!==V.receiveShadow)Ne.receiveShadow=V.receiveShadow,dt.setValue(B,"receiveShadow",V.receiveShadow);if((k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&F.environment!==null)Jt.envMapIntensity.value=F.environmentIntensity;if(Jt.dfgLUT!==void 0)Jt.dfgLUT.value=Zy();if(ri){if(dt.setValue(B,"toneMappingExposure",P.toneMappingExposure),Ne.needsLights)oa(Jt,Oi);if(xe&&k.fog===!0)te.refreshFogUniforms(Jt,xe);if(te.refreshMaterialUniforms(Jt,k,ke,Oe,T.state.transmissionRenderTarget[S.id]),Ne.needsLights&&Ne.numLightProbeGrids>0){let Et=w,Ht=0;for(let Sn of T.state.lightProbeGridArray){if(Sn.texture===null)continue;Et.textures[Ht]=Sn.texture,Et.min[Ht]=Sn.boundingBox.min,Et.max[Ht]=Sn.boundingBox.max,Et.resolution[Ht]=Sn.resolution,Et.intensity[Ht]=Sn.intensity,Ht++}for(let Sn in Et)Et[Sn].length=Ht;Jt.probesSH.value=Et.textures,Jt.probesMin.value=Et.min,Jt.probesMax.value=Et.max,Jt.probesResolution.value=Et.resolution,Jt.probesIntensity.value=Et.intensity}to.upload(B,Ds(Ne),Jt,Ye)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0)to.upload(B,Ds(Ne),Jt,Ye),k.uniformsNeedUpdate=!1;if(k.isSpriteMaterial)dt.setValue(B,"center",V.center);if(dt.setValue(B,"modelViewMatrix",V.modelViewMatrix),dt.setValue(B,"normalMatrix",V.normalMatrix),dt.setValue(B,"modelMatrix",V.matrixWorld),k.uniformsGroups!==void 0){let Et=k.uniformsGroups;for(let Ht=0,Sn=Et.length;Ht<Sn;Ht++){let Ns=Et[Ht];Me.update(Ns,Kt),Me.bind(Ns,Kt)}}return Kt}function oa(S,F){S.ambientLightColor.needsUpdate=F,S.sunLights.needsUpdate=F,S.sunLightShadows.needsUpdate=F,S.directionalLights.needsUpdate=F,S.directionalLightShadows.needsUpdate=F,S.pointLights.needsUpdate=F,S.pointLightShadows.needsUpdate=F,S.spotLights.needsUpdate=F,S.spotLightShadows.needsUpdate=F,S.rectAreaLights.needsUpdate=F,S.hemisphereLights.needsUpdate=F}function _o(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return Q},this.getRenderTarget=function(){return z},this.setRenderTargetTextures=function(S,F,X){let k=We.get(S);if(k.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1)k.__useRenderToTexture=!1;We.get(S.texture).__webglTexture=F,We.get(S.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:X,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,F){let X=We.get(S);X.__webglFramebuffer=F,X.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(S,F=0,X=0){z=S,W=F,Q=X;let k=null,V=!1,xe=!1;if(S){let ge=We.get(S);if(ge.__useDefaultFramebuffer!==void 0){se.bindFramebuffer(B.FRAMEBUFFER,ge.__webglFramebuffer),ne.copy(S.viewport),Pe.copy(S.scissor),Ce=S.scissorTest,se.viewport(ne),se.scissor(Pe),se.setScissorTest(Ce),ie=-1;return}else if(ge.__webglFramebuffer===void 0)Ye.setupRenderTarget(S);else if(ge.__hasExternalTextures)Ye.rebindTextures(S,We.get(S.texture).__webglTexture,We.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let qe=S.depthTexture;if(ge.__boundDepthTexture!==qe){if(qe!==null&&We.has(qe)&&(S.width!==qe.image.width||S.height!==qe.image.height))throw Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ye.setupDepthRenderbuffer(S)}}let be=S.texture;if(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)xe=!0;let He=We.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget){if(Array.isArray(He[F]))k=He[F][X];else k=He[F];V=!0}else if(S.samples>0&&Ye.useMultisampledRTT(S)===!1)k=We.get(S).__webglMultisampledFramebuffer;else if(Array.isArray(He))k=He[X];else k=He;ne.copy(S.viewport),Pe.copy(S.scissor),Ce=S.scissorTest}else ne.copy(et).multiplyScalar(ke).round(),Pe.copy(Ze).multiplyScalar(ke).round(),Ce=Dt;if(X!==0)k=O;if(se.bindFramebuffer(B.FRAMEBUFFER,k))se.drawBuffers(S,k);if(se.viewport(ne),se.scissor(Pe),se.setScissorTest(Ce),V){let ge=We.get(S.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+F,ge.__webglTexture,X)}else if(xe){let ge=F;for(let be=0;be<S.textures.length;be++){let He=We.get(S.textures[be]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+be,He.__webglTexture,X,ge)}}else if(S!==null&&X!==0){let ge=We.get(S.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ge.__webglTexture,X)}ie=-1};function la(S){let F=We.get(S);if(F.__readFormat!==S.format||F.__readType!==S.type)F.__readFormat=S.format,F.__readType=S.type,F.__formatReadable=Yt.textureFormatReadable(S.format),F.__typeReadable=Yt.textureTypeReadable(S.type);return F}if(this.readRenderTargetPixels=function(S,F,X,k,V,xe,Ee,ge=0){if(!(S&&S.isWebGLRenderTarget)){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=We.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ee!==void 0)be=be[Ee];if(Array.isArray(be))be=be[0];if(be){let He=se.getBoundFramebuffer(B.READ_FRAMEBUFFER);se.bindFramebuffer(B.READ_FRAMEBUFFER,be);try{let qe=S.textures[ge],ut=qe.format,Le=qe.type;if(S.textures.length>1)B.readBuffer(B.COLOR_ATTACHMENT0+ge);let Je=la(qe);if(Je.__formatReadable===!1){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Je.__typeReadable===!1){$e("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(F>=0&&F<=S.width-k&&(X>=0&&X<=S.height-V))B.readPixels(F,X,k,V,re.convert(ut),re.convert(Le),xe)}finally{se.bindFramebuffer(B.READ_FRAMEBUFFER,He)}}},this.readRenderTargetPixelsAsync=async function(S,F,X,k,V,xe,Ee,ge=0){if(!(S&&S.isWebGLRenderTarget))throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=We.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ee!==void 0)be=be[Ee];if(Array.isArray(be))be=be[0];if(be)if(F>=0&&F<=S.width-k&&(X>=0&&X<=S.height-V)){let He=se.getBoundFramebuffer(B.READ_FRAMEBUFFER);se.bindFramebuffer(B.READ_FRAMEBUFFER,be);let qe=S.textures[ge],ut=qe.format,Le=qe.type;if(S.textures.length>1)B.readBuffer(B.COLOR_ATTACHMENT0+ge);let Je=la(qe);if(Je.__formatReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Je.__typeReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Lt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Lt),B.bufferData(B.PIXEL_PACK_BUFFER,xe.byteLength,B.STREAM_READ),B.readPixels(F,X,k,V,re.convert(ut),re.convert(Le),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),se.bindFramebuffer(B.READ_FRAMEBUFFER,He);let Ct=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Cf(B,Ct,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Lt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,xe),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(Lt),B.deleteSync(Ct),xe}else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,F=null,X=0){let k=Math.pow(2,-X),V=Math.floor(S.image.width*k),xe=Math.floor(S.image.height*k),Ee=F!==null?F.x:0,ge=F!==null?F.y:0;Ye.setTexture2D(S,0),se.activeTexture(B.TEXTURE0),B.copyTexSubImage2D(B.TEXTURE_2D,X,0,0,Ee,ge,V,xe),se.unbindTexture()},this.copyTextureToTexture=function(S,F,X=null,k=null,V=0,xe=0){let Ee,ge,be,He,qe,ut,Le,Je,Lt,Ct=S.isCompressedTexture?S.mipmaps[xe]:S.image;if(X!==null)Ee=X.max.x-X.min.x,ge=X.max.y-X.min.y,be=X.isBox3?X.max.z-X.min.z:1,He=X.min.x,qe=X.min.y,ut=X.isBox3?X.min.z:0;else{let dt=Math.pow(2,-V);if(Ee=Math.floor(S.width*dt),ge=Math.floor(S.height*dt),S.isDataArrayTexture)be=Ct.depth;else if(S.isData3DTexture)be=Math.floor(Ct.depth*dt);else be=1;He=0,qe=0,ut=0}if(k!==null)Le=k.x,Je=k.y,Lt=k.z;else Le=0,Je=0,Lt=0;let vt=re.convert(F.format),mn=re.convert(F.type),Ne;if(F.isData3DTexture)Ye.setTexture3D(F,0),Ne=B.TEXTURE_3D;else if(F.isDataArrayTexture||F.isCompressedArrayTexture)Ye.setTexture2DArray(F,0),Ne=B.TEXTURE_2D_ARRAY;else Ye.setTexture2D(F,0),Ne=B.TEXTURE_2D;se.activeTexture(B.TEXTURE0),se.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,F.flipY),se.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),se.pixelStorei(B.UNPACK_ALIGNMENT,F.unpackAlignment);let Qt=se.getParameter(B.UNPACK_ROW_LENGTH),at=se.getParameter(B.UNPACK_IMAGE_HEIGHT),si=se.getParameter(B.UNPACK_SKIP_PIXELS),Kt=se.getParameter(B.UNPACK_SKIP_ROWS),ls=se.getParameter(B.UNPACK_SKIP_IMAGES);se.pixelStorei(B.UNPACK_ROW_LENGTH,Ct.width),se.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ct.height),se.pixelStorei(B.UNPACK_SKIP_PIXELS,He),se.pixelStorei(B.UNPACK_SKIP_ROWS,qe),se.pixelStorei(B.UNPACK_SKIP_IMAGES,ut);let ri=S.isDataArrayTexture||S.isData3DTexture,Oi=F.isDataArrayTexture||F.isData3DTexture;if(S.isDepthTexture){let dt=We.get(S),Jt=We.get(F),Ln=We.get(dt.__renderTarget),Et=We.get(Jt.__renderTarget);se.bindFramebuffer(B.READ_FRAMEBUFFER,Ln.__webglFramebuffer),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let Ht=0;Ht<be;Ht++){if(ri)B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,We.get(S).__webglTexture,V,ut+Ht),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,We.get(F).__webglTexture,xe,Lt+Ht);B.blitFramebuffer(He,qe,He+Ee,qe+ge,Le,Je,Le+Ee,Je+ge,B.DEPTH_BUFFER_BIT,B.NEAREST)}se.bindFramebuffer(B.READ_FRAMEBUFFER,null),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||We.has(S)){let dt=We.get(S),Jt=We.get(F);se.bindFramebuffer(B.READ_FRAMEBUFFER,U),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,N);for(let Ln=0;Ln<be;Ln++){if(ri)B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,dt.__webglTexture,V,ut+Ln);else B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,dt.__webglTexture,V);if(Oi)B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Jt.__webglTexture,xe,Lt+Ln);else B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Jt.__webglTexture,xe);if(V!==0)B.blitFramebuffer(He,qe,He+Ee,qe+ge,Le,Je,Le+Ee,Je+ge,B.COLOR_BUFFER_BIT,B.NEAREST);else if(Oi)B.copyTexSubImage3D(Ne,xe,Le,Je,Lt+Ln,He,qe,Ee,ge);else B.copyTexSubImage2D(Ne,xe,Le,Je,He,qe,Ee,ge)}se.bindFramebuffer(B.READ_FRAMEBUFFER,null),se.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(Oi)if(S.isDataTexture||S.isData3DTexture)B.texSubImage3D(Ne,xe,Le,Je,Lt,Ee,ge,be,vt,mn,Ct.data);else if(F.isCompressedArrayTexture)B.compressedTexSubImage3D(Ne,xe,Le,Je,Lt,Ct.width,Ct.height,be,vt,Ct.data);else B.texSubImage3D(Ne,xe,Le,Je,Lt,Ee,ge,be,vt,mn,Ct);else if(S.isDataTexture)B.texSubImage2D(B.TEXTURE_2D,xe,Le,Je,Ee,ge,vt,mn,Ct.data);else if(S.isCompressedTexture)B.compressedTexSubImage2D(B.TEXTURE_2D,xe,Le,Je,Ct.width,Ct.height,vt,Ct.data);else B.texSubImage2D(B.TEXTURE_2D,xe,Le,Je,Ee,ge,vt,mn,Ct);if(se.pixelStorei(B.UNPACK_ROW_LENGTH,Qt),se.pixelStorei(B.UNPACK_IMAGE_HEIGHT,at),se.pixelStorei(B.UNPACK_SKIP_PIXELS,si),se.pixelStorei(B.UNPACK_SKIP_ROWS,Kt),se.pixelStorei(B.UNPACK_SKIP_IMAGES,ls),xe===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0)B.generateMipmap(Ne);se.unbindTexture()},this.initRenderTarget=function(S){if(We.get(S).__webglFramebuffer===void 0)Ye.setupRenderTarget(S)},this.initTexture=function(S){if(S.isCubeTexture)Ye.setTextureCube(S,0);else if(S.isData3DTexture)Ye.setTexture3D(S,0);else if(S.isDataArrayTexture||S.isCompressedArrayTexture)Ye.setTexture2DArray(S,0);else Ye.setTexture2D(S,0);se.unbindTexture()},this.resetState=function(){W=0,Q=0,z=null,se.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ih}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ot._getDrawingBufferColorSpace(e),t.unpackColorSpace=ot._getUnpackColorSpace()}}var no=async(e)=>typeof e==="string"?(await fetch(e)).arrayBuffer():e;async function Ap(e){let t=await fetch(e);if(!t.ok)throw Error("No bird: "+t.status);let n=await new Response(t.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),i=new DataView(n).getUint32(0,!0),s=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,i))),r=4+i,a=(o)=>n.slice(r+s.parts[o][0],r+s.parts[o][0]+s.parts[o][1]);return{model:Jy(s,new Uint8Array(n,r)),fur:a("fur"),feathers:a("feathers"),rig:s.rig}}function Ky(e,t,n,i){let s=new Int32Array(n),r=0;for(let a=0;a<n;a++){let o=e[t+a]|(i?e[t+n+a]<<8:0);r+=o>>1^-(o&1),s[a]=r}return s}function Jy(e,t){let n=new Vt,i=e.nodes.map((r)=>{let a=r.joint?new Ys:new zt;return a.name=r.name,a.position.fromArray(r.t),a.quaternion.fromArray(r.r),a});e.nodes.forEach((r,a)=>(r.up<0?n:i[r.up]).add(i[a]));let s=new Zs(e.joints.map((r)=>i[r]),e.inverse.map((r)=>new Ae().fromArray(r)));for(let r of e.meshes){let{n:a,t:o}=r,l=new Ot,c=r.at,h=(w,b)=>{let T=Ky(t,c,w,b);return c+=w*(b?2:1),T},u=new Float32Array(a*3),d=new Float32Array(a*3),f=new Float32Array(a*3),_=new Uint8Array(a*4),x=new Float32Array(a*4);for(let w=0;w<3;w++){let b=h(a,!0);for(let T=0;T<a;T++)u[T*3+w]=r.min[w]+b[T]/16383*r.span[w]}for(let w=0;w<3;w++){let b=h(a,r.shiny);for(let T=0;T<a;T++)d[T*3+w]=b[T]/(r.shiny?16383:63)}for(let w=0;w<r.tones;w++){let b=h(a);for(let T=0;T<a;T++){let E=(b[T]/127)**2;if(r.tones===1)f.fill(E,T*3,T*3+3);else f[T*3+w]=E}}for(let w=0;w<r.slots;w++){let b=h(a),T=h(a);for(let E=0;E<a;E++)_[E*4+w]=b[E],x[E*4+w]=T[E]/100}let p=h(o*3,!0),m=new(a>65535?Uint32Array:Uint16Array)(o*3);m.set(p),l.setAttribute("position",new _t(u,3)),l.setAttribute("normal",new _t(d,3)),l.setAttribute("color",new _t(f,3)),l.setAttribute("skinIndex",new _t(_,4)),l.setAttribute("skinWeight",new _t(x,4)),l.setIndex(new _t(m,1));let v=new Or(l,new yn({name:r.name,color:new Re().fromArray(r.color),roughness:r.rough,vertexColors:!0}));v.name=r.name,v.normalizeSkinWeights(),n.add(v),v.bind(s,new Ae)}return n}function nr(e){let t=e.attributes.position,n=e.attributes.normal,i=e.index?.array;if(!i||!n||t.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute||!(t.array instanceof Float32Array)||!(n.array instanceof Float32Array))return void e.computeVertexNormals();let s=t.array,r=n.array;r.fill(0);for(let a=0;a<i.length;a+=3){let o=i[a]*3,l=i[a+1]*3,c=i[a+2]*3,h=s[l],u=s[l+1],d=s[l+2],f=s[c]-h,_=s[c+1]-u,x=s[c+2]-d,p=s[o]-h,m=s[o+1]-u,v=s[o+2]-d,w=_*v-x*m,b=x*p-f*v,T=f*m-_*p;r[o]+=w,r[o+1]+=b,r[o+2]+=T,r[l]+=w,r[l+1]+=b,r[l+2]+=T,r[c]+=w,r[c+1]+=b,r[c+2]+=T}for(let a=0;a<r.length;a+=3){let o=Math.sqrt(r[a]*r[a]+r[a+1]*r[a+1]+r[a+2]*r[a+2])||1;r[a]/=o,r[a+1]/=o,r[a+2]/=o}n.needsUpdate=!0}var As=0.008333333333333333,vn=()=>new I,ao=Wt.clamp,Be=vn(),It=vn(),hn=vn(),Zr=vn(),io=new Ft,jy=new Ft,Qy=new Ft,Rp=new Ae,ce=(e,t,n)=>{let i=ao((n-e)/(t-e),0,1);return i*i*(3-2*i)},ir=(e,t)=>Math.exp(-((e/t)**2));class uu{constructor(e,t,n){Object.assign(this,{cols:e,rows:t,damp:0.955,give:1.05,max:0.2,fall:0.0006},n);let i=e*t;this.p=new Float32Array(i*3),this.o=new Float32Array(i*3),this.q=new Float32Array(i*3),this.lh=new Float32Array(i),this.lv=new Float32Array(i),this.fresh=!0}settle(){this.p.set(this.q),this.o.set(this.q),this.fresh=!1}measure(){let{cols:e,rows:t,q:n}=this,i=(s,r)=>Math.hypot(n[s]-n[r],n[s+1]-n[r+1],n[s+2]-n[r+2]);for(let s=0;s<t;s++)for(let r=0;r<e;r++){let a=s*e+r;this.lh[a]=i(a*3,(s*e+(r+1)%e)*3),this.lv[a]=s<t-1?i(a*3,(a+e)*3):0}}step(e,t){if(this.fresh)this.settle();let{cols:n,rows:i,p:s,o:r,q:a}=this;for(let l=0;l<i;l++){let c=e(l/(i-1));for(let h=0;h<n;h++){let u=(l*n+h)*3;for(let d=0;d<3;d++){let f=(s[u+d]-r[u+d])*this.damp;r[u+d]=s[u+d],s[u+d]+=f+(a[u+d]-s[u+d])*c}s[u+1]-=this.fall*(1-c),s[u]+=t*(1-c)}}let o=(l,c,h,u,d)=>{let f=s[c]-s[l],_=s[c+1]-s[l+1],x=s[c+2]-s[l+2],p=Math.hypot(f,_,x)||0.000001,m=p>h*this.give?h*this.give:p<h*0.62?h*0.62:p;if(m===p)return;let v=(p-m)/p;s[l]+=f*v*u,s[l+1]+=_*v*u,s[l+2]+=x*v*u,s[c]-=f*v*d,s[c+1]-=_*v*d,s[c+2]-=x*v*d};for(let l=0;l<2;l++)for(let c=0;c<i;c++)for(let h=0;h<n;h++){let u=c*n+h;if(o(u*3,(c*n+(h+1)%n)*3,this.lh[u],0.5,0.5),c<i-1)o(u*3,(u+n)*3,this.lv[u],c?0.5:0,c?0.5:1)}for(let l=0;l<s.length;l+=3){let c=s[l]-a[l],h=s[l+1]-a[l+1],u=s[l+2]-a[l+2],d=Math.hypot(c,h,u);if(d>this.max){let f=this.max/d;s[l]=a[l]+c*f,s[l+1]=a[l+1]+h*f,s[l+2]=a[l+2]+u*f}}}}class du extends uu{constructor(){super(40,11,{max:0.09});this.drift=[vn(),vn()],this.rest=new Float32Array(this.p.length),this.half=new Uint16Array(1760);for(let e=0;e<11;e++)for(let t=0;t<40;t++){let n=2.12-e/10*1.06,i=(t/40-0.5)*Math.PI*2,s=0.86*Math.sqrt(Math.max(0.35,1-((n-1.55)/0.75)**2));this.rest.set([Math.sin(i)*s,n,Math.cos(i)*s*0.93],(e*40+t)*3)}this.map=new Qi(this.half,40,11,pi,Qn),this.map.wrapS=Ti,this.map.magFilter=this.map.minFilter=an,this.map.needsUpdate=!0}aim(e,t,n){let i=this.q;if(!this.base0)this.q.set(this.rest),this.measure(),this.base0=!0;for(let r=0;r<i.length;r+=3){let a=this.rest,o=a[r],l=a[r+1],c=a[r+2],h=ce(1.75,1.1,l);Be.set(o,l,c),Be.y+=Math.max(0,n[o>0?0:1])*0.13*ce(0.15,0.8,Math.abs(o))*(1-0.35*h),It.copy(Be).applyMatrix4(t),Be.applyMatrix4(e).lerp(It,h*0.55),i[r]=Be.x,i[r+1]=Be.y,i[r+2]=Be.z}}share(e){Rp.copy(e).invert();let{p:t,rest:n,half:i,cols:s,rows:r}=this,a=Pl.toHalfFloat;for(let o=0;o<r;o++)for(let l=0;l<s;l++){let c=o*s+l,h=c*3;Be.set(t[h],t[h+1],t[h+2]).applyMatrix4(Rp);let u=Be.x-n[h],d=Be.y-n[h+1],f=Be.z-n[h+2],_=Math.hypot(n[h],n[h+2]),x=(u*n[h]+f*n[h+2])/_,p=Math.max(0,-0.03-x),m=o?c-s:c,v=o<r-1?c+s:c,w=this.lv[m]+(o&&o<r-1?this.lv[c]:0),b=Math.hypot(t[m*3]-t[v*3],t[m*3+1]-t[v*3+1],t[m*3+2]-t[v*3+2]);if(o===6&&(l===17||l===23))this.drift[l===23?0:1].set(u+n[h]/_*p,d,f+n[h+2]/_*p);i[c*4]=a(u+n[h]/_*p),i[c*4+1]=a(d),i[c*4+2]=a(f+n[h+2]/_*p),i[c*4+3]=a(ao((1-b/(o&&o<r-1?w:this.lv[o?m:c]))*3.2,0,1))}this.map.needsUpdate=!0}}var At=144,Vn=40,$r=[0,2.7,0],Yr=[0.86,0.9,0.84];function ev(e){let t=ir(e,0.5),n=ce(1.3,2.8,Math.abs(e));return[2.2+0.2*n-0.34*t,0.7+0.03*n+0.03*t,0.15+0.075*n-0.055*t,n]}function Pp(e,t,n=1){let i=-0.2+0.3*t,s=ce(i-0.035*n,i+0.02*n,e)*ce(0.85,0.15,e),r=ce(i+0.05*n,i-0.05*n,e)*ce(-0.75,-0.15,e);return[s*0.04-r*0.016,s*-0.024+r*0.012]}function Lp(e,t,n){let[i,s,r,a]=ev(e),o=-2.55+t*5.15,l=r*Math.cos(o),c=1.42*r*Math.sin(o),h=a*ir(o+0.55,0.95),u=0.016*Math.sin(e*8+o*1.6)*ce(0.5,1.4,Math.abs(e))+0.009*Math.sin(e*17-o*2.2)*ce(0.4,1.1,Math.abs(e)),[d,f]=Pp(e,t),_=s+(l+u+d)*0.92+c*0.38+h*0.1,x=i+c*0.92-(l+u)*0.38-h*0.26+f;return n.set(Math.sin(e)*_,x,Math.cos(e)*_*0.96)}var Cp=(e,t,n,i)=>{let s=ao(e.dot(t),-1,1),r=Math.acos(s);if(r<0.001)return i.copy(e);let a=Math.sin(r),o=Math.sin((1-n)*r)/a,l=Math.sin(n*r)/a;return i.set(e.x*o+t.x*l,e.y*o+t.y*l,e.z*o+t.z*l)},so=vn(),ro=vn(),Ip=vn(),Bl=vn();function tv(e,t,n,i){Bl.set(Math.sin(e)*0.79,1.96+0.05*ce(1,2.6,Math.abs(e)),Math.cos(e)*0.77),so.set((Bl.x-$r[0])/Yr[0],(Bl.y-$r[1])/Yr[1],(Bl.z-$r[2])/Yr[2]);let s=so.length();so.normalize();let r=Math.abs(e),a=1.1;ro.set(Math.sin(a)*Math.sin(e),-Math.cos(r)*Math.sin(a),Math.cos(a)),ro.y+=Math.max(0,-0.4-ro.y)*0.92,ro.lerp(hn.set(Math.sin(e)*0.88,-0.47-0.1*ir(e,0.42),Math.cos(e)*0.88),1-ce(0.55,1.4,r)).normalize(),Cp(so,ro,0.26+0.74*n,Ip),Cp(so,Ip,t,i);let o=1-n,l=1+(s-1)*(1-ce(0,0.3,t))+0.1*ir(i.y-0.35,0.5)*ce(0.2,-0.7,i.z)+0.21*ce(-0.15,-0.5,i.y)*ce(0.1,0.5,t)+0.02*Math.sin(t*34+1.8*Math.sin(e*2))*ir(t-0.22,0.14)*ce(0.6,1.6,r)+o*0.085*Math.sin(t*17+1.5*Math.sin(e*2))*ce(0,0.2,t)*ce(0.4,1.2,r)+0.02*Math.sin(e*7+t*6)*ce(0.3,1,r)*(1-0.6*t)+0.01*Math.sin(e*13-t*9)*ce(0.3,1,r),[c]=Pp(e,t,2.6),h=c*0.8*ce(0,0.3,t);return i.set($r[0]+i.x*Yr[0]*(l+h),$r[1]+i.y*Yr[1]*l,$r[2]+i.z*Yr[2]*(l+h))}function hu(e,t,n,i){let s=ce(0,0.34,n);if(Lp(e,t,i),s>0)tv(e,t,n,Zr),i.lerp(Zr,s);return i}class fu extends uu{constructor(e){super(48,12,{max:0.16,fall:0.0004,give:1.12});this.s=0,this.last=-1;let t=At*Vn;this.rest=new Float32Array(t*3),this.mid=new Float32Array(t*3),this.hw=new Float32Array(t);let n=this.g=new Ot,i=[];this.pos=new Float32Array(t*6);let s=new Float32Array(t*6),r=new Float32Array(t*6);for(let o=0;o<Vn;o++)for(let l=0;l<At;l++){let c=o*At+l,h=o/(Vn-1),u=(l/At-0.5)*Math.PI*2;Lp(u,h,Be),r.set([Be.x,Be.y,Be.z],c*3),r.set([Be.x,Be.y,Be.z],(t+c)*3);let d=1-0.42*ir(h-0.885,0.014),f=0.55+0.45*ce(0,0.22,h);s.fill(d*f,c*3,c*3+3),s.fill(0.62+0.3*ce(0.8,1,h),(t+c)*3,(t+c)*3+3)}let a=(o,l,c,h)=>i.push(o,l,c,l,h,c);for(let o=0;o<Vn-1;o++)for(let l=0;l<At;l++){let c=(l+1)%At,h=o*At+l,u=o*At+c;a(h,u,h+At,u+At),a(t+u,t+h,t+u+At,t+h+At)}for(let o=0;o<At;o++){let l=(o+1)%At,c=(Vn-1)*At;a(c+o,c+l,t+c+o,t+c+l)}n.setIndex(i),n.setAttribute("position",new _t(this.pos,3)),n.setAttribute("normal",new _t(new Float32Array(t*6),3)),n.setAttribute("color",new _t(s,3)),n.setAttribute("aRest",new _t(r,3)),this.mesh=new st(n,e),this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0}weight(e,t){return ce(0.05,0.75,e)*(0.24+0.76*ce(0.15,0.8,t))}place(e,t,n,i,s){let r=this.weight(e,t);return It.copy(s).applyMatrix4(i),s.applyMatrix4(n).lerp(It,r)}aim(e,t){this.max=0.06+0.1*this.s;let n=this.q;for(let i=0;i<12;i++)for(let s=0;s<48;s++){hu((s/48-0.5)*Math.PI*2,i/11,this.s,Be),this.place(i/11,this.s,e,t,Be);let r=(i*48+s)*3;n[r]=Be.x,n[r+1]=Be.y,n[r+2]=Be.z}this.measure()}rim(e,t,n,i){return hu(e,1,this.s,i),this.place(1,this.s,t,n,i)}draw(e,t,n){let i=At*Vn,{rest:s,mid:r,pos:a,p:o,q:l}=this;if(Math.abs(this.s-this.last)>0.0001){this.last=this.s;for(let c=0;c<Vn;c++)for(let h=0;h<At;h++){hu((h/At-0.5)*Math.PI*2,c/(Vn-1),this.s,Be);let u=(c*At+h)*3;s[u]=Be.x,s[u+1]=Be.y,s[u+2]=Be.z}}for(let c=0;c<Vn;c++){let h=c/(Vn-1),u=Math.min(10.999,h*11),d=u|0,f=u-d;for(let _=0;_<At;_++){let x=(c*At+_)*3;Be.set(s[x],s[x+1],s[x+2]),this.place(h,this.s,e,t,Be);let p=_/3,m=p|0,v=p-m,w=(m+1)%48,b=(d*48+m)*3,T=(d*48+w)*3,E=b+144,g=T+144,y=(1-f)*(1-v),P=(1-f)*v,D=f*(1-v),C=f*v,O=(U)=>(o[b+U]-l[b+U])*y+(o[T+U]-l[T+U])*P+(o[E+U]-l[E+U])*D+(o[g+U]-l[g+U])*C;Be.x+=O(0),Be.y+=O(1),Be.z+=O(2),Be.applyMatrix4(n),r[x]=Be.x,r[x+1]=Be.y,r[x+2]=Be.z}}for(let c=0;c<Vn;c++){let h=c/(Vn-1),u=0.024*(1-0.15*h)+0.012*ce(0.88,0.94,h),d=0.01*ir(h-0.885,0.016),f=Math.min(Vn-1,c+1)*At,_=Math.max(0,c-1)*At;for(let x=0;x<At;x++){let p=(c*At+x)*3,m=(x+1)%At,v=(x+At-1)%At,w=(c*At+m)*3,b=(c*At+v)*3,T=(f+x)*3,E=(_+x)*3;Be.set(r[w]-r[b],r[w+1]-r[b+1],r[w+2]-r[b+2]),It.set(r[T]-r[E],r[T+1]-r[E+1],r[T+2]-r[E+2]),hn.crossVectors(Be,It).normalize();let g=u-d,y=p+i*3;a[p]=r[p]+hn.x*g,a[p+1]=r[p+1]+hn.y*g,a[p+2]=r[p+2]+hn.z*g,a[y]=r[p]-hn.x*u,a[y+1]=r[p+1]-hn.y*u,a[y+2]=r[p+2]-hn.z*u}}this.g.attributes.position.needsUpdate=!0,nr(this.g)}}class pu{constructor(e,t,n,i){this.side=e,this.front=t,this.n=10,this.L=0.047,this.p=[];for(let c=0;c<10;c++)this.p.push({p:vn(),o:vn()});this.fresh=!0,this.curve=new Ks(this.p.map((c)=>c.p));let s=this.S=36,r=this.K=8,a=[];this.pos=new Float32Array((s+1)*r*3);for(let c=0;c<s;c++)for(let h=0;h<r;h++){let u=c*r+h,d=c*r+(h+1)%r;a.push(u,u+r,d,d,u+r,d+r)}let o=this.g=new Ot;o.setIndex(a),o.setAttribute("position",new _t(this.pos,3)),this.group=new Vt;let l=new st(o,n);this.tip=new st(new qa(0.021,0.045,4,12),i);for(let c of[l,this.tip])c.castShadow=c.receiveShadow=!0,c.frustumCulled=!1,this.group.add(c)}depth(e,t){return this.flat(e,t)+(this.bulge?this.bulge(e,t):0)}flat(e,t){let n=ao((e+0.4)/0.05,0,15.999),i=ao((t-1)/0.025,0,47.999),s=n|0,r=i|0,a=n-s,o=i-r,l=this.front;return(l[s][r]*(1-a)+l[s+1][r]*a)*(1-o)+(l[s][r+1]*(1-a)+l[s+1][r+1]*a)*o}step(e,t,n){let i=this.p;Be.set(this.side*0.125,1.955,0),Be.z=this.depth(Be.x,Be.y)+0.03;let s=Be.applyMatrix4(e);if(this.fresh)i.forEach((r,a)=>{r.p.copy(s),r.p.y-=a*this.L,r.o.copy(r.p)}),this.fresh=!1;hn.copy(s).sub(i[0].p).multiplyScalar(0.8),i.forEach((r,a)=>{if(!a)return;r.p.add(hn),r.o.add(hn),It.copy(r.p).sub(r.o).multiplyScalar(a>7?0.982:0.974),r.o.copy(r.p),r.p.add(It),r.p.y-=9.8*As*As*1,r.p.x+=n*0.5}),i[0].p.copy(s);for(let r=0;r<7;r++){for(let a=1;a<this.n;a++){It.copy(i[a].p).sub(i[a-1].p);let o=It.length()||0.000001,l=(o-this.L)/o;if(a===1)i[a].p.addScaledVector(It,-l);else{let c=a===9?0.25:0.5;i[a].p.addScaledVector(It,-l*c),i[a-1].p.addScaledVector(It,l*(1-c))}}for(let a=1;a<this.n;a++){Be.copy(i[a].p).applyMatrix4(t);let o=this.depth(Be.x,Be.y)+0.024;if(Be.z<o)Be.z=o,i[a].p.copy(Be.applyMatrix4(e)),i[a].o.lerp(i[a].p,0.22)}i[0].p.copy(s.set(this.side*0.125,1.955,this.depth(this.side*0.125,1.955)+0.03).applyMatrix4(e))}}draw(e){let{S:t,K:n,pos:i,curve:s}=this;Be.set(0,0,1);for(let o=0;o<=t;o++){s.getPoint(o/t,It),s.getTangent(o/t,hn),Zr.set(0,0,1).cross(hn).normalize();let l=vn().crossVectors(hn,Zr);for(let c=0;c<n;c++){let h=c/n*6.2832,u=0.0165*(1+0.08*Math.sin(o*2.2+h*2));Be.copy(It).addScaledVector(Zr,Math.cos(h)*u).addScaledVector(l,Math.sin(h)*u).applyMatrix4(e),i.set([Be.x,Be.y,Be.z],(o*n+c)*3)}}this.g.attributes.position.needsUpdate=!0,nr(this.g);let r=this.p[9].p,a=this.p[8].p;this.tip.quaternion.setFromUnitVectors(Zr.set(0,-1,0),Be.copy(r).sub(a).transformDirection(e).normalize()),this.tip.position.copy(r).applyMatrix4(e).addScaledVector(Be,0.025)}}class mu{constructor(e,t,n,i=1){this.limp=i,this.bones=e,this.k=n,this.rest=t.map((s)=>vn().fromArray(s)),this.len=this.rest.slice(1).map((s,r)=>s.distanceTo(this.rest[r])),this.p=this.rest.map(()=>({p:vn(),o:vn()})),this.q=this.rest.map(vn),this.phase=t[3][0]*9,this.fresh=!0}measure(){for(let e=0;e<3;e++)this.len[e]=this.rest[e].distanceTo(this.rest[e+1])}step(e,t,n){this.rest.forEach((r,a)=>this.q[a].copy(r).applyMatrix4(e));let i=this.p,s=this.q;if(this.fresh)i.forEach((r,a)=>{r.p.copy(s[a]),r.o.copy(s[a])}),this.fresh=!1;hn.copy(s[0]).sub(i[0].p).multiplyScalar(0.62);for(let r=1;r<4;r++)i[r].p.add(hn),i[r].o.add(hn);i[0].p.copy(s[0]);for(let r=1;r<4;r++){let a=i[r];if(It.copy(a.p).sub(a.o).multiplyScalar(0.955),a.o.copy(a.p),a.p.add(It),Be.copy(s[r]).sub(s[r-1]).normalize().lerp(It.copy(s[r-1]).sub(r>1?s[r-2]:s[0]).normalize(),0),r>1)It.copy(i[r-1].p).sub(i[r-2].p).normalize(),hn.copy(s[r-1]).sub(s[r-2]).normalize(),io.setFromUnitVectors(hn,It),Be.applyQuaternion(io);Be.multiplyScalar(this.len[r-1]).add(i[r-1].p),a.p.addScaledVector(Be.sub(a.p),this.k[r-1]);let o=n*r*0.00006;a.p.x+=Math.sin(t*2.3+this.phase+r*0.8)*o,a.p.y+=Math.sin(t*1.7+this.phase*1.3)*o,It.copy(a.p).sub(s[r]);let l=[0,0.07,0.17,0.3][r]*this.limp;if(It.length()>l)It.setLength(l),a.p.copy(s[r]).add(It),a.o.lerp(a.p,0.3);It.copy(a.p).sub(i[r-1].p),a.p.copy(i[r-1].p).addScaledVector(It,this.len[r-1]/(It.length()||0.000001))}}draw(e){e.getWorldQuaternion(io);let t=Qy.copy(io),n=jy.copy(io),i=this.p;for(let s=0;s<3;s++){Be.copy(this.rest[s+1]).sub(this.rest[s]).normalize().applyQuaternion(t),It.copy(i[s+1].p).sub(i[s].p).normalize();let r=new Ft().setFromUnitVectors(Be,It).multiply(t);this.bones[s].quaternion.copy(n.invert()).multiply(r),n.copy(r)}}}var Dp=0.205,nv=1.45,oo=30,Di=11,zl=Wt.clamp,sr=Wt.lerp,Kr=`uniform vec3 uFace[2]; uniform float uPuff, uJaw;
  float mouth(vec3 p) { vec3 q = (p - vec3(0., 2.425, .62)) / vec3(.128, .105, .20); return smoothstep(1.12, .92, length(q)) * smoothstep(.02, .14, uJaw); }   // 1 inside the open beak
  vec3 act(vec3 p) { vec3 f = mix(uFace[1], uFace[0], smoothstep(-.07, .07, p.x)); float ax = abs(p.x), front = smoothstep(.15, .42, p.z);
    float g = smoothstep(.26, .02, abs(p.y - 2.88)) * front * smoothstep(.64, .44, ax); vec3 q = (vec3(ax, p.y, p.z) - vec3(.33, 2.39, .54)) / vec3(.22, .17, .28); float c = exp(-dot(q, q));
    vec3 h = (p - vec3(0., 2.36, .64)) / vec3(.17, .13, .22); p += vec3(0., -.13, -.05) * exp(-dot(h, h)) * uJaw;   // the chin gives way to the beak
    p.y += g * (f.x * .065 + f.y * (ax - .24) * .26); return p + vec3(sign(p.x) * .25, .75, .6) * c * f.z * .075; }`,Up=()=>({uFace:{value:[new I,new I]},uPuff:{value:0},uJaw:{value:0}}),Np={up:0.17,low:-0.52,tilt:0,raise:0,slant:0,cheek:0,jaw:0,smile:0,pupil:1,puff:0,crest:0},kl={cool:{},neutral:{up:0.32,low:-0.54,raise:0.08},proud:{up:0.37,low:-0.14,raise:0.24,slant:0.44,cheek:0.85,smile:1,jaw:0.18,pupil:0.95,crest:0.83,look:[0.12,0.19]},oops:{L:{up:0.08,low:-0.19},R:{up:0.78,low:-0.63},raise:0.54,slant:-0.65,jaw:0.25,smile:-0.61,crest:-0.38,look:[-0.31,-0.16]},wry:{L:{up:0.69,raise:1.12},R:{up:0.22,raise:-0.11},low:-0.38,cheek:0.38,smile:0.53,jaw:0.05,look:[0.25,0.08]},grin:{up:0.58,low:-0.3,raise:0.45,cheek:0.8,smile:1,jaw:0.34,pupil:1.1,crest:0.2},happy:{up:0.66,low:-0.22,raise:0.6,cheek:1,smile:1,jaw:0.48,pupil:1.15,crest:0.4},laugh:{up:0.4,low:0.4,raise:0.6,cheek:1.1,smile:1,jaw:0.5,crest:0.3},wow:{up:1.02,low:-0.95,raise:1.25,pupil:0.62,jaw:0.55,smile:-0.3,puff:0.7,crest:1},think:{L:{up:0.12,raise:-0.25,slant:0.35},R:{up:0.58,raise:1.2,slant:-0.2},smile:-0.3,look:[-0.42,0.34]},sad:{up:0.26,low:-0.46,tilt:-0.34,raise:0.45,slant:-1.1,smile:-1,pupil:1.18,crest:-1,look:[0.06,-0.34]},angry:{up:0.2,low:-0.3,tilt:0.4,raise:-0.35,slant:1.15,smile:-0.8,pupil:0.78,puff:0.9,crest:0.8,jaw:0.05},wink:{L:{up:0.6,raise:0.8},R:{up:0.32,low:0.32,cheek:1.2,raise:-0.1},cheek:0.6,smile:1,jaw:0.36,pupil:1.1,crest:0.2},sleepy:{up:-0.2,low:-0.46,raise:-0.1,crest:-0.7,look:[0,-0.2]}},iv=["up","low","tilt","raise","slant","cheek"],sv=["jaw","smile","pupil","puff","crest"];function rv(e){let t=new Bt({color:"#fff",roughness:0.1,clearcoat:1,clearcoatRoughness:0.03,envMapIntensity:1.1});return t.onBeforeCompile=(n)=>{Object.assign(n.uniforms,e),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vE;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vE = position;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vE; uniform vec3 uLook; uniform float uPupil; float eGlint = 0.;
      float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(fract(sin(i * 127.1) * 4375.5), fract(sin((i + 1.) * 127.1) * 4375.5), f); }`).replace("#include <color_fragment>",`
      vec3 e = normalize(vE), rx = normalize(cross(vec3(0., 1., 0.), uLook)), ry = cross(uLook, rx); vec2 q = vec2(dot(e, rx), dot(e, ry));
      float a = acos(clamp(dot(e, uLook), -1., 1.)), w = fwidth(a) + .006, an = atan(q.y, q.x), IR = .52, PU = .285 * uPupil, k = clamp((a - PU) / (IR - PU), 0., 1.);
      float fib = n1((an + 3.1416) * 13.) * .6 + n1((an + 3.1416) * 31. + k * 1.5) * .4;
      vec3 iris = mix(vec3(.060, .022, .010), vec3(.30, .125, .045), smoothstep(.05, .85, k)) * (.62 + .75 * fib); iris += vec3(.34, .16, .05) * smoothstep(.2, -.9, q.y / IR) * k * .55;
      iris *= 1. - .82 * smoothstep(.76, 1., k);
      vec3 ball = vec3(.93, .87, .78) * (1. - .30 * smoothstep(.75, 1.45, a)), col = mix(iris, ball, smoothstep(IR - w, IR + w + .012, a)); col = mix(vec3(.004), col, smoothstep(PU - w, PU + w, a));
      eGlint = smoothstep(.092, .092 - w, length(q - vec2(-.17, .19))) + .55 * smoothstep(.040, .040 - w, length(q - vec2(.16, -.15)));
      diffuseColor.rgb = col;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(eGlint) * .95 + diffuseColor.rgb * .16;`)},t.customProgramCacheKey=()=>"eyeball",t}class gu{constructor(e){this.side=e,this.group=new Vt,this.group.position.set(0.245*e,2.66,0.47),this.group.quaternion.setFromUnitVectors(new I(0,0,1),new I(0.05*e,-0.03,1).normalize()),this.u={uLook:{value:new I(0,0,1)},uPupil:{value:1}};let t=new st(new js(Dp,64,48),rv(this.u));t.receiveShadow=!0,this.group.add(t);let n=new Bt({vertexColors:!0,roughness:0.72,sheen:0.5,sheenRoughness:0.5,sheenColor:"#5cc4ff",side:xt});this.lids=[1,-1].map((i)=>{let s=new Ot,r=[],a=[],o=new Re,l=oo+1;for(let h=0;h<=Di;h++)for(let u=0;u<=oo;u++){let d=Math.min(1,h/(Di-2));if(o.set("#0b62ae").lerp(new Re(i>0?"#1f97e2":"#1a88d2"),ce(0.1,0.8,d)),h>=Di-3)o.set("#03152e");o.toArray(a,(h*l+u)*3)}for(let h=0;h<Di;h++)for(let u=0;u<oo;u++){let d=h*l+u,f=d+l;i>0?r.push(d,f,d+1,d+1,f,f+1):r.push(d,d+1,f,d+1,f+1,f)}s.setAttribute("position",new _t(new Float32Array(l*(Di+1)*3),3).setUsage(Fa)),s.setAttribute("color",new lt(a,3)),s.setIndex(r);let c=new st(s,n);return c.frustumCulled=!1,c.castShadow=c.receiveShadow=!0,this.group.add(c),{top:i,g:s}})}shape(e,t,n,i){let s=sr(t,e,0.22);e=sr(e,s,i),t=sr(t,s,i);let r=sr(1.9,3.2,ce(0,0.3,e-t));for(let{top:a,g:o}of this.lids){let l=o.attributes.position.array,c=0;for(let h=0;h<=Di;h++)for(let u=0;u<=oo;u++){let d=u/oo*2-1,f=d*nv,_=1-Math.abs(d)**r,x=n*d*this.side,p=sr(-0.06,e+x,_),m=Math.min(p,sr(-0.06,t+x*0.25,_)),v=a>0?Math.max(p,m):m,w=a*1.5,b=Math.min(1,h/(Di-2)),T=sr(w,v+a*(b===1?0:0.035),1-(1-b)**1.5)+(h===Di?a*0.02:0),E=Dp+(h===Di?0.001:h===Di-1?0.022:0.021+0.005*Math.sin(b*3.1)),g=Math.cos(T);l[c++]=Math.sin(f)*g*E,l[c++]=Math.sin(T)*E,l[c++]=Math.cos(f)*g*E}o.attributes.position.needsUpdate=!0,nr(o)}}}class _u{constructor(e,t){this.u=e,this.jaw=t.jaw,this.eyes=[new gu(1),new gu(-1)],this.group=new Vt,this.group.matrixAutoUpdate=!1,this.eyes.forEach((i)=>this.group.add(i.group)),this.beak={uSmile:{value:0}},this.now={},this.vel={};let n=this.target("cool");for(let i in n)this.now[i]=n[i],this.vel[i]=0;this.gaze=new _e,this.aim=new _e,this.turned=new _e,this.next=1,this.blinkAt=2,this.shut=0,this.tufts=[1,-1].flatMap((i)=>[0,1,2,3,4,5].map((s)=>({s:i,i:s,pts:[0,1,2,3].map(()=>new I),nrm:new I,wide:0.052-0.003*s,blunt:0.35,seed:s/7+(i>0?0.1:0.4),lean:i,base:"#04508f",tip:"#0f86d6"}))),this.brows=new lo(this.tufts)}target(e,t){let n={...kl[e],...t},i={};for(let[s,r]of["L","R"].entries())for(let a of iv)i[a+s]=n[r]?.[a]??n[a]??Np[a];for(let s of sv)i[s]=n[s]??Np[s];return i}step(e,t,n,i,s,r){let a=this.target(n,i),o=Math.max(1,Math.ceil(t/0.008)),l=t/o;for(let _ in a){let x=/^(up|low|tilt)/.test(_),p=x?420:210,m=x?30:19;for(let v=0;v<o;v++)this.vel[_]+=((a[_]-this.now[_])*p-this.vel[_]*m)*l,this.now[_]+=this.vel[_]*l}let c=kl[n].look;if(e>this.next){let _=Math.random();this.next=e+0.7+Math.random()*2.2;let x=c?c[0]+(Math.random()-0.5)*0.16:_<0.5?NaN:(Math.random()-0.5)*1,p=c?c[1]+(Math.random()-0.5)*0.12:(Math.random()-0.55)*0.4;if(this.roam=[x,p],Math.random()<0.3)this.blinkAt=Math.min(this.blinkAt,e)}let h=this.roam??[NaN,0],u=c?h:s.close?s.at:Number.isNaN(h[0])?s.you:h;this.aim.set(zl(u[0],-0.75,0.75),zl(u[1],-0.45,0.45)),this.turned.lerp(this.aim,1-Math.exp(-t*4.5));let d=1-Math.exp(-t*38);if(this.gaze.x+=(zl(this.aim.x-r.x,-0.52,0.52)-this.gaze.x)*d,this.gaze.y+=(zl(this.aim.y-r.y,-0.38,0.38)-this.gaze.y)*d,e>this.blinkAt+0.24)this.blinkAt=e+(n==="wow"?3:Math.random()<0.18?0.1:1.8+Math.random()*3.2);let f=e-this.blinkAt;this.shut=f<0?0:ce(0,0.07,f)*ce(0.22,0.1,f)}draw(e,t,n){let i=this.now,s=this.gaze.x,r=this.gaze.y;this.group.matrix.copy(t).multiply(e),this.group.matrixWorldNeedsUpdate=!0,this.eyes.forEach((a,o)=>{let l=s-0.025*a.side;a.u.uLook.value.set(Math.sin(l)*Math.cos(r),Math.sin(r),Math.cos(l)*Math.cos(r)),a.u.uPupil.value=i.pupil;let c=r*0.35;a.shape(i["up"+o]+c,Math.min(i["low"+o]+c*0.5,i["up"+o]+c),i["tilt"+o],this.shut),this.u.uFace.value[o].set(i["raise"+o],i["slant"+o],i["cheek"+o])}),this.u.uPuff.value=i.puff,this.u.uJaw.value=Math.max(0,i.jaw);{let a=Math.max(0,i.jaw);this.jaw.scale.set(1+0.75*a,1+0.22*a,1+0.22*a)}this.beak.uSmile.value=i.smile,this.jaw.quaternion.setFromAxisAngle(av,Math.max(0,i.jaw));for(let a of this.tufts){let o=a.s>0?0:1,l=a.i/5,c=i["raise"+o]*0.06+i["slant"+o]*(l-0.42)*0.115,h=0.085+0.245*l,u=2.985+0.03*Math.sin(l*2.6)+c,d=0.75-1.05*l+i["slant"+o]*0.34,f=0.165-0.035*l;for(let _=0;_<4;_++){let x=_/3,p=h+f*x,m=u+d*f*x-0.02*x*x,v=0.62*Math.sqrt(Math.max(0.05,1-(p/0.65)**2-((m-2.7)/0.74)**2))+0.062+0.012*x+0.004*(5-a.i);a.pts[_].set(p*a.s,m,v).applyMatrix4(e)}a.nrm.set(a.s*h*0.9,0.45,1).normalize().transformDirection(e)}this.brows.draw(t)}}var av=new I(1,0,0);var xu=5,Fp=["spine","head","haL","haR",...["L","R"].flatMap((e)=>[0,1,2,3].flatMap((t)=>[`f${e}${t}a`,`f${e}${t}b`]))];function yu(e,t){let n=e.byteLength/24,i=new DataView(e),s=new Int16Array(n*4),r=new Int16Array(n*4),a=new Int8Array(n*4),o=new Uint8Array(n*4),l=new Uint8Array(n*4);for(let h=0,u=0;h<n;h++,u+=24)for(let d=0;d<3;d++)if(s[h*4+d]=i.getInt16(u+d*2,!0),r[h*4+d]=i.getInt16(u+8+d*2,!0),a[h*4+d]=i.getInt8(u+16+d),o[h*4+d]=i.getUint8(u+20+d),!d)l.set([i.getUint8(u+6),i.getUint8(u+7),i.getUint8(u+15),i.getUint8(u+14)],h*4);let c=(h,u,d)=>t.setAttribute(h,new Dn(u,4,d));return c("aP",s,!0),c("aV",r,!0),c("aN",a,!0),c("aC",o,!0),c("aM",l,!1),t.instanceCount=n,n}async function Op(e,t){let n=new Ts,i=[],s=[];for(let f=0;f<xu;f++)for(let _ of[-1,1])i.push(_,f/(xu-1),0);for(let f=0;f<xu-1;f++){let _=f*2;s.push(_,_+1,_+2,_+1,_+3,_+2)}n.setAttribute("position",new lt(i,3)),n.setAttribute("normal",new lt(i.map((f,_)=>_%3===2?1:0),3)),n.setIndex(s);let r=yu(await no(e),n),a={uB:{value:Fp.map(()=>new Ae)},uCam:{value:new I},uLin:{value:new I},uAng:{value:new I},uPivot:{value:new I(0,2.1,0)},uTime:{value:0},uTouch:{value:new mt(0,-9,0,0)},uDrag:{value:new I},uHood:{value:0},uTuck:{value:new _e},uWide:{value:0.0044},uKey:{value:new I(0,0,1)},...Up()},o=new yn({roughness:0.75,side:xt,envMapIntensity:0.8});o.onBeforeCompile=(f)=>{Object.assign(f.uniforms,a),f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
      attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uCam, uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uWide, uHood; uniform vec2 uTuck;
      varying vec3 vCol, vTan; varying float vT; ${Kr}`).replace("#include <beginnormal_vertex>",`
      float t = position.y, seed = aM.z / 255., w = aM.y / 255.;
      mat4 b = aM.x < .5 ? uB[0] * (1. - w) + uB[1] * w : uB[int(aM.x + .5)];
      vec3 root = (b * vec4(aM.x < .5 ? act(aP.xyz * 4.) : aP.xyz * 4., 1.)).xyz, nrm = normalize(mat3(b) * aN.xyz), v = mat3(b) * (aV.xyz * .5) * (1. - .75 * uHood * step(aM.x, .5) * smoothstep(2.28, 2.12, aP.y * 4.)) * (1. - .55 * step(3.5, aM.x) * (aM.x < 11.5 ? uTuck.x : uTuck.y));   // the raised hood presses the neck flat
      float gape = mouth(aP.xyz * 4.) * step(aM.x, .5); v *= 1. - .9 * gape; root -= nrm * .10 * gape; v += nrm * length(v) * uPuff * .55 * step(aM.x, .5) * smoothstep(2.15, 2.45, aP.y * 4.);
      float len = length(v), flex = (.55 + .9 * seed) * len / .13 * (aM.x > .5 ? .45 : mix(.12, 1., smoothstep(1.1, 1.8, root.y)));
      vec3 bend = (aM.x > .5 ? uLin * .5 : uLin + cross(uAng, root - uPivot)) * flex;
      float gust = sin(uTime * 1.3 + root.x * 3. + root.y * 2.) + .5 * sin(uTime * 2.7 + root.z * 5. + seed * 2.);
      bend += vec3(.010, .004, .006) * gust * flex;
      vec3 away = root - uTouch.xyz; float press = uTouch.w * exp(-dot(away, away) / .035);
      vec3 flat_ = away - nrm * dot(away, nrm);
      bend += (normalize(flat_ + 1e-4) * .10 + uDrag * 1.0 - nrm * .09) * press * flex;
      vec3 tip = v + bend; float lift = dot(tip, nrm); tip += nrm * max(0., .16 * len - lift); tip = normalize(tip) * len;
      vec3 c = root + v * t + (tip - v) * t * t;
      vec3 tan_ = normalize(v + (tip - v) * 2. * t);
      vec3 side = normalize(cross(tan_, uCam - c) + 1e-5);
      c += side * position.x * uWide * (1. - .92 * t * t) * (.8 + .5 * seed);
      vCol = aC.rgb * aC.rgb * mix(.34, 1.18, smoothstep(0., .85, t)) * mix(.45, 1., aM.w / 255.) * (.88 + .24 * seed); vT = t;
      vTan = normalize((modelViewMatrix * vec4(tan_, 0.)).xyz);
      vec3 objectNormal = normalize(nrm + tan_ * .25 + side * position.x * .35);`).replace("#include <begin_vertex>","vec3 transformed = c;"),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vCol, vTan; varying float vT; uniform vec3 uKey;`).replace("#include <color_fragment>","diffuseColor.rgb = vCol;").replace("#include <normal_fragment_begin>","float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
      vec3 eyeDir = normalize(vViewPosition), H = normalize(eyeDir + uKey), T = normalize(vTan); float th = dot(T, H);
      float shine = pow(sqrt(max(0., 1. - th * th)), 42.) * smoothstep(-.1, .5, dot(normal, uKey));
      float edge = pow(1. - abs(dot(normal, eyeDir)), 3.);
      reflectedLight.directDiffuse += (vCol + .05) * (shine * .40 + edge * .30) * vT;`)};let l=new st(n,o);l.frustumCulled=!1,l.receiveShadow=!0;let c=t.skeleton,h=Fp.map((f)=>c.bones.findIndex((_)=>_.name===f)),u=new Ae,d=new I;return l.sync=(f,_)=>{u.copy(l.matrixWorld).invert(),h.forEach((x,p)=>a.uB.value[p].multiplyMatrices(c.bones[x].matrixWorld,c.boneInverses[x]).premultiply(u)),a.uCam.value.copy(f.position).applyMatrix4(u),a.uTime.value=_},Object.assign(l,{u:a,strands:r})}var vu=(e,t)=>{let n=new Ts,i=[],s=[];for(let r=0;r<=t;r++)for(let a=0;a<=e;a++)i.push(a/e*2-1,1-(1-r/t)**1.7,0);for(let r=0;r<t;r++)for(let a=0;a<e;a++){let o=r*(e+1)+a,l=o+e+1;s.push(o,o+1,l,o+1,l+1,l)}return n.setAttribute("position",new lt(i,3)),n.setAttribute("normal",new lt(i.map((r,a)=>a%3===2?1:0),3)),n.setIndex(s),n},ov="float outline(float t, float blunt) { float k = max(0., (t - blunt) / (1. - blunt)); return mix(.10, 1., smoothstep(0., .34, t)) * sqrt(max(0., 1. - k * k)); }",lv=`varying vec3 vCol; varying vec3 vF; varying float vSeed; uniform float uBarbs, uFray;
  float h1(float n) { return fract(sin(n * 91.17) * 4375.85); }`,cv=`float ax = abs(vF.x), line = vF.y * vF.z - ax * uBarbs, cell = floor(line * .33 + vSeed * 37.), f = fract(line * .33 + vSeed * 37.);
  float soft = clamp(1. - fwidth(line) * .9, 0., 1.), barb = sin(line * 6.2832) * soft;
  float fray = .05 + uFray * (.13 * h1(cell + sign(vF.x) * 17. + vSeed * 53.) + .10 * smoothstep(.65, 1., vF.y)), notch = uFray * uFray * step(.86, h1(cell * 1.7 + sign(vF.x) * 5. + vSeed)) * smoothstep(.5, .0, abs(f - .5)) * .34;
  float rim = 1. - fray - notch, wide = fwidth(vF.x) + .015, quill = smoothstep(.055 + wide, .02, ax) * smoothstep(1., .75, vF.y);
  diffuseColor.a = smoothstep(rim + wide, rim - wide, ax); if (diffuseColor.a < .08) discard;
  diffuseColor.rgb = vCol * (1. + .11 * barb) * (1. - .22 * smoothstep(.45, 1., ax / max(rim, .2))) * mix(1., 1.35, quill * .6 * uFray);`;function Mu(e,t,n,i){return e.customProgramCacheKey=()=>e.type+n.length,e.onBeforeCompile=(s)=>{if(Object.assign(s.uniforms,t),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
${ov}
${i}
varying vec3 vCol; varying vec3 vF; varying float vSeed;`).replace("#include <begin_vertex>","vec3 transformed = c;"),s.vertexShader=s.vertexShader.includes("#include <beginnormal_vertex>")&&!e.isMeshDepthMaterial?s.vertexShader.replace("#include <beginnormal_vertex>",n):s.vertexShader.replace("vec3 transformed = c;",n+`
vec3 transformed = c;`).replace("#include <beginnormal_vertex>",""),e.isMeshDepthMaterial)return;s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
`+lv).replace("#include <color_fragment>",cv).replace("#include <normal_fragment_begin>","float faceDirection = gl_FrontFacing ? 1. : -1.; vec3 normal = normalize(vNormal) * faceDirection; vec3 nonPerturbedNormal = normal;").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.); reflectedLight.directDiffuse += vCol * edge * .16 * vF.y;`)},e}var Bp=(e)=>new yn({roughness:0.62,side:xt,envMapIntensity:0.85,alphaToCoverage:!0,blending:Jo,blendSrc:Pr,blendDst:jo,blendSrcAlpha:Pr,blendDstAlpha:Pr,...e});async function zp(e,t,n){let i=n?vu(2,5):vu(4,8);yu(await no(e),i);let s={...t,uBarbs:{value:2.6},uFray:{value:0.45}},r=new st(i,Mu(Bp({roughness:0.9,envMapIntensity:0.7}),s,`
    float t = position.y, X = position.x, seed = aM.z / 255., w = aM.y / 255.; mat4 b = aM.x < .5 ? uB[0] * (1. - w) + uB[1] * w : uB[int(aM.x + .5)];
    float tuck = aM.x < .5 ? 0. : (aM.x < 2.5 || (aM.x > 3.5 && aM.x < 11.5) ? uTuck.x : uTuck.y);
    vec3 root = (b * vec4(aM.x < .5 ? act(aP.xyz * 4.) : aP.xyz * 4., 1.)).xyz, nrm = normalize(mat3(b) * aN.xyz), v = mat3(b) * (aV.xyz * .5) * (1. - .55 * uHood * step(aM.x, .5) * smoothstep(2.28, 2.12, aP.y * 4.)) * (1. - .3 * tuck);
    float gape = mouth(aP.xyz * 4.) * step(aM.x, .5); v *= 1. - .9 * gape; root -= nrm * .10 * gape; v += nrm * length(v) * uPuff * (.30 + .30 * seed) * step(aM.x, .5) * smoothstep(2.15, 2.45, aP.y * 4.); float len = length(v), flex = (.6 + .8 * seed) * len / .13 * (aM.x > .5 ? .35 : mix(.12, .8, smoothstep(1.1, 1.8, aP.y * 4.)));
    float gust = sin(uTime * 1.3 + root.x * 3. + root.y * 2.) + .5 * sin(uTime * 2.7 + root.z * 5. + seed * 2.);
    vec3 bend = ((aM.x > .5 ? uLin * .5 : uLin + cross(uAng, root - uPivot)) + vec3(.012, .004, .008) * gust) * flex;
    vec3 away = root - uTouch.xyz; float press = uTouch.w * exp(-dot(away, away) / .035); bend += (normalize(away - nrm * dot(away, nrm) + 1e-4) * .08 + uDrag * .8 - nrm * .05) * press * flex;
    bend *= .42 * len / (.42 * len + length(bend)); bend -= nrm * max(0., dot(bend, nrm)) * .6;   // ruffle, but never stand on end
    vec3 tip = v + bend; tip += nrm * max(0., .10 * len - dot(tip, nrm)); tip = normalize(tip) * len;
    vec3 c = root + v * t + (tip - v) * t * t, tan_ = normalize(v + (tip - v) * 2. * t), side = normalize(cross(tan_, nrm)); vec3 up = cross(side, tan_);
    float W = len * (.36 + .08 * seed) * outline(t, .40); c += side * X * W - up * X * X * W * .20 + nrm * (.004 + .05 * len * t);
    vCol = aC.rgb * aC.rgb * mix(.26, 1.25, smoothstep(.20, .95, t)) * mix(.45, 1., aM.w / 255.) * (.84 + .32 * seed); vF = vec3(X, t, 9.); vSeed = seed;
    vec3 objectNormal = normalize(up + side * X * .30 + tan_ * (.40 * t - .05));`,`attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uHood; uniform vec2 uTuck; ${Kr}`));return r.frustumCulled=!1,r.receiveShadow=!0,r}class lo{constructor(e){this.list=e;let t=e.length,n=vu(8,22),i=(l,c)=>{let h=new Dn(new Float32Array(t*c),c);return h.setUsage(Fa),n.setAttribute(l,h),h};this.a=[0,1,2,3].map((l)=>i("q"+l,3)),this.n=i("qn",3),this.s=i("qs",4),this.c0=i("qa",3),this.c1=i("qb",3),n.instanceCount=t;let s=new Re;e.forEach((l,c)=>{s.set(l.base).toArray(this.c0.array,c*3),s.set(l.tip).toArray(this.c1.array,c*3)});let r=`float t = position.y, X = position.x, k = 1. - t; vec3 m1 = (q1 * 18. - q0 * 5. - q2 * 9. + q3 * 2.) / 6., m2 = (q2 * 18. - q3 * 5. - q1 * 9. + q0 * 2.) / 6.;   // a curve through all four points
      vec3 c = q0 * k * k * k + m1 * 3. * k * k * t + m2 * 3. * k * t * t + q3 * t * t * t, tan_ = normalize((m1 - q0) * k * k + (m2 - m1) * 2. * k * t + (q3 - m2) * t * t + 1e-6);
      vec3 side = normalize(cross(tan_, qn) + 1e-6), up = cross(side, tan_); float W = qs.x * outline(t, qs.y) * (X * qs.w > 0. ? 1.14 : .80); c += side * X * W - up * X * X * W * .30;
      vCol = mix(qa, qb, smoothstep(.05, .95, t)) * mix(.42, 1.06, smoothstep(0., .38, t)); vF = vec3(X, t, qs.x > .085 ? 46. : 30.); vSeed = qs.z; vec3 objectNormal = normalize(up + side * X * .5);`,a="attribute vec3 q0, q1, q2, q3, qn, qa, qb; attribute vec4 qs;",o={uBarbs:{value:4.5},uFray:{value:0.8}};this.mesh=new st(n,Mu(Bp({roughness:0.55}),o,r,a)),this.mesh.customDepthMaterial=Mu(new er({depthPacking:Ua,side:xt}),o,r,a),this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0}draw(e){let t=new I;this.list.forEach((n,i)=>{n.pts.forEach((s,r)=>t.copy(s).applyMatrix4(e).toArray(this.a[r].array,i*3)),t.copy(n.nrm).transformDirection(e).toArray(this.n.array,i*3),this.s.array.set([n.wide*(n.grow??1),n.blunt,n.seed,n.lean],i*4)});for(let n of[...this.a,this.n,this.s])n.needsUpdate=!0}}var hv=new Float64Array(1),ow=new Int32Array(hv.buffer);function Su(e,t){if(t===bh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),e;if(t===Nr||t===Na){let n=e.getIndex();if(n===null){let r=[],a=e.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);e.setIndex(r),n=e.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),e}let i=n.count-2,s=[];if(t===Nr)for(let r=1;r<=i;r++)s.push(n.getX(0)),s.push(n.getX(r)),s.push(n.getX(r+1));else for(let r=0;r<i;r++)if(r%2===0)s.push(n.getX(r)),s.push(n.getX(r+1)),s.push(n.getX(r+2));else s.push(n.getX(r+2)),s.push(n.getX(r+1)),s.push(n.getX(r));if(s.length/3!==i)console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");return e.setIndex(s),e.clearGroups(),e}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),e}function kp(e){let t=new Map,n=new Map,i=e.clone();return Hp(e,i,function(s,r){t.set(r,s),n.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,a=t.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return n.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function Hp(e,t,n){n(e,t);for(let i=0;i<e.children.length;i++)Hp(e.children[i],t.children[i],n)}class ar extends ts{constructor(e){super(e);this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Zp(t)}),this.register(function(t){return new Kp(t)}),this.register(function(t){return new Jp(t)}),this.register(function(t){return new am(t)}),this.register(function(t){return new om(t)}),this.register(function(t){return new lm(t)}),this.register(function(t){return new Qp(t)}),this.register(function(t){return new em(t)}),this.register(function(t){return new tm(t)}),this.register(function(t){return new nm(t)}),this.register(function(t){return new Yp(t)}),this.register(function(t){return new im(t)}),this.register(function(t){return new jp(t)}),this.register(function(t){return new rm(t)}),this.register(function(t){return new sm(t)}),this.register(function(t){return new qp(t)}),this.register(function(t){return new Tu(t,ct.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Tu(t,ct.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new cm(t)})}load(e,t,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let l=Es.extractUrlBase(e);r=Es.resolveURL(l,this.path)}else r=Es.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){if(i)i(l);else console.error(l);s.manager.itemError(e),s.manager.itemEnd(e)},o=new Za(this.manager);o.setPriority(this.priority),o.setCache(this.cache),o.setPath(this.path),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(e,function(l){try{s.parse(l,r,function(c){t(c),s.manager.itemEnd(e)},a)}catch(c){a(c)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){if(this.pluginCallbacks.indexOf(e)===-1)this.pluginCallbacks.push(e);return this}unregister(e){if(this.pluginCallbacks.indexOf(e)!==-1)this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1);return this}parse(e,t,n,i){let s,r={},a={},o=new TextDecoder;if(typeof e==="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(o.decode(new Uint8Array(e,0,4))===hm){try{r[ct.KHR_BINARY_GLTF]=new um(e)}catch(h){if(i)i(h);return}s=JSON.parse(r[ct.KHR_BINARY_GLTF].content)}else s=JSON.parse(o.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){if(i)i(Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new gm(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let c=0;c<this.pluginCallbacks.length;c++){let h=this.pluginCallbacks[c](l);if(!h.name)console.error("THREE.GLTFLoader: Invalid plugin found: missing name");a[h.name]=h,r[h.name]=!0}if(s.extensionsUsed)for(let c=0;c<s.extensionsUsed.length;++c){let h=s.extensionsUsed[c],u=s.extensionsRequired||[];switch(h){case ct.KHR_MATERIALS_UNLIT:r[h]=new $p;break;case ct.KHR_DRACO_MESH_COMPRESSION:r[h]=new dm(s,this.dracoLoader);break;case ct.KHR_TEXTURE_TRANSFORM:r[h]=new fm;break;case ct.KHR_MESH_QUANTIZATION:r[h]=new pm;break;default:if(u.indexOf(h)>=0&&a[h]===void 0)console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(r),l.setPlugins(a),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}}function uv(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function qt(e,t,n){let i=e.json.materials[t];if(i.extensions&&i.extensions[n])return i.extensions[n];return null}var ct={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class qp{constructor(e){this.parser=e,this.name=ct.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];if(s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0)e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,o=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],l,c=new Re(16777215);if(o.color!==void 0)c.setRGB(o.color[0],o.color[1],o.color[2],zn);let h=o.range!==void 0?o.range:0;switch(o.type){case"directional":l=new ws(c),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Gr(c),l.distance=h;break;case"spot":l=new Al(c),l.distance=h,o.spot=o.spot||{},o.spot.innerConeAngle=o.spot.innerConeAngle!==void 0?o.spot.innerConeAngle:0,o.spot.outerConeAngle=o.spot.outerConeAngle!==void 0?o.spot.outerConeAngle:Math.PI/4,l.angle=o.spot.outerConeAngle,l.penumbra=1-o.spot.innerConeAngle/o.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw Error("THREE.GLTFLoader: Unexpected light type: "+o.type)}if(l.position.set(0,0,0),Ni(l,o),o.intensity!==void 0)l.intensity=o.intensity;return l.name=t.createUniqueName(o.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e!=="light")return;return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],a=(s.extensions&&s.extensions[this.name]||{}).light;if(a===void 0)return null;return this._loadLight(a).then(function(o){return n._getNodeRef(t.cache,a,o)})}}class $p{constructor(){this.name=ct.KHR_MATERIALS_UNLIT}getMaterialType(){return Hn}extendParams(e,t,n){let i=[];e.color=new Re(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;e.color.setRGB(r[0],r[1],r[2],zn),e.opacity=r[3]}if(s.baseColorTexture!==void 0)i.push(n.assignTexture(e,"map",s.baseColorTexture,xs))}return Promise.all(i)}}class Yp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();if(n.emissiveStrength!==void 0)t.emissiveIntensity=n.emissiveStrength;return Promise.resolve()}}class Zp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0)t.clearcoat=n.clearcoatFactor;if(n.clearcoatTexture!==void 0)i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture));if(n.clearcoatRoughnessFactor!==void 0)t.clearcoatRoughness=n.clearcoatRoughnessFactor;if(n.clearcoatRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture));if(n.clearcoatNormalTexture!==void 0){if(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0){let s=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new _e(s,s)}}return Promise.all(i)}}class Kp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture));return Promise.all(i)}}class Jp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_DISPERSION}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();return t.dispersion=n.dispersion!==void 0?n.dispersion:0,Promise.resolve()}}class jp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.iridescenceFactor!==void 0)t.iridescence=n.iridescenceFactor;if(n.iridescenceTexture!==void 0)i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture));if(n.iridescenceIor!==void 0)t.iridescenceIOR=n.iridescenceIor;if(n.iridescenceThicknessMinimum!==void 0)t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum;if(n.iridescenceThicknessMaximum!==void 0)t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum;if(n.iridescenceThicknessTexture!==void 0)i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture));return Promise.all(i)}}class Qp{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SHEEN}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new Re(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let s=n.sheenColorFactor;t.sheenColor.setRGB(s[0],s[1],s[2],zn)}if(n.sheenRoughnessFactor!==void 0)t.sheenRoughness=n.sheenRoughnessFactor;if(n.sheenColorTexture!==void 0)i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,xs));if(n.sheenRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture));return Promise.all(i)}}class em{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.transmissionFactor!==void 0)t.transmission=n.transmissionFactor;if(n.transmissionTexture!==void 0)i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture));return Promise.all(i)}}class tm{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_VOLUME}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0)i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture));t.attenuationDistance=n.attenuationDistance||1/0;let s=n.attenuationColor||[1,1,1];return t.attenuationColor=new Re().setRGB(s[0],s[1],s[2],zn),Promise.all(i)}}class nm{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_IOR}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();if(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0)t.ior=1000;return Promise.resolve()}}class im{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_SPECULAR}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0)i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let s=n.specularColorFactor||[1,1,1];if(t.specularColor=new Re().setRGB(s[0],s[1],s[2],zn),n.specularColorTexture!==void 0)i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,xs));return Promise.all(i)}}class sm{constructor(e){this.parser=e,this.name=ct.EXT_MATERIALS_BUMP}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0)i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture));return Promise.all(i)}}class rm{constructor(e){this.parser=e,this.name=ct.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return qt(this.parser,e,this.name)!==null?Bt:null}extendMaterialParams(e,t){let n=qt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.anisotropyStrength!==void 0)t.anisotropy=n.anisotropyStrength;if(n.anisotropyRotation!==void 0)t.anisotropyRotation=n.anisotropyRotation;if(n.anisotropyTexture!==void 0)i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture));return Promise.all(i)}}class am{constructor(e){this.parser=e,this.name=ct.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=t.options.ktx2Loader;if(!r)if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");else return null;return t.loadTextureImage(e,s.source,r)}}class om{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],a=i.images[r.source],o=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);if(l!==null)o=l}return n.loadTextureImage(e,r.source,o)}}class lm{constructor(e){this.parser=e,this.name=ct.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],a=i.images[r.source],o=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);if(l!==null)o=l}return n.loadTextureImage(e,r.source,o)}}class Tu{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported)if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");else return null;return s.then(function(a){let o=i.byteOffset||0,l=i.byteLength||0,c=i.count,h=i.byteStride,u=new Uint8Array(a,o,l);if(r.decodeGltfBufferAsync)return r.decodeGltfBufferAsync(c,h,u,i.mode,i.filter).then(function(d){return d.buffer});else return r.ready.then(function(){let d=new ArrayBuffer(c*h);return r.decodeGltfBuffer(new Uint8Array(d),c,h,u,i.mode,i.filter),d})})}else return null}}class cm{constructor(e){this.name=ct.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==ni.TRIANGLES&&l.mode!==ni.TRIANGLE_STRIP&&l.mode!==ni.TRIANGLE_FAN&&l.mode!==void 0)return null;let r=n.extensions[this.name].attributes,a=[],o={};for(let l in r)a.push(this.parser.getDependency("accessor",r[l]).then((c)=>(o[l]=c,o[l])));if(a.length<1)return null;return a.push(this.parser.createNodeMesh(e)),Promise.all(a).then((l)=>{let c=l.pop(),h=c.isGroup?c.children:[c],u=l[0].count,d=[];for(let f of h){let _=new Ae,x=new I,p=new Ft,m=new I(1,1,1),v=new Br(f.geometry,f.material,u);for(let b=0;b<u;b++){if(o.TRANSLATION)x.fromBufferAttribute(o.TRANSLATION,b);if(o.ROTATION)p.fromBufferAttribute(o.ROTATION,b);if(o.SCALE)m.fromBufferAttribute(o.SCALE,b);v.setMatrixAt(b,_.compose(x,p,m))}let w=null;for(let b in o)if(b==="_COLOR_0"){let T=o[b];v.instanceColor=new Dn(T.array,T.itemSize,T.normalized)}else if(b!=="TRANSLATION"&&b!=="ROTATION"&&b!=="SCALE"){if(w===null){let E=v.geometry;w=new Ot,w.name=E.name;for(let g in E.attributes)w.setAttribute(g,E.attributes[g]);for(let g in E.morphAttributes)w.morphAttributes[g]=E.morphAttributes[g];if(E.index!==null)w.setIndex(E.index);w.morphTargetsRelative=E.morphTargetsRelative;for(let g of E.groups)w.addGroup(g.start,g.count,g.materialIndex);if(E.boundingBox!==null)w.boundingBox=E.boundingBox.clone();if(E.boundingSphere!==null)w.boundingSphere=E.boundingSphere.clone();w.drawRange.start=E.drawRange.start,w.drawRange.count=E.drawRange.count,w.userData=Object.assign({},E.userData),v.geometry=w}let T=o[b];w.setAttribute(b,new Dn(T.array,T.itemSize,T.normalized))}zt.prototype.copy.call(v,f),this.parser.assignFinalMaterial(v),d.push(v)}if(c.isGroup)return c.clear(),c.add(...d),c;return d[0]})}}var hm="glTF",co=12,Gp={JSON:1313821514,BIN:5130562};class um{constructor(e){this.name=ct.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,co),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==hm)throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");else if(this.header.version<2)throw Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-co,s=new DataView(e,co),r=0;while(r<i){let a=s.getUint32(r,!0);r+=4;let o=s.getUint32(r,!0);if(r+=4,o===Gp.JSON){let l=new Uint8Array(e,co+r,a);this.content=n.decode(l)}else if(o===Gp.BIN){let l=co+r;this.body=e.slice(l,l+a)}r+=a}if(this.content===null)throw Error("THREE.GLTFLoader: JSON content not found.")}}class dm{constructor(e,t){if(!t)throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ct.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,r=e.extensions[this.name].attributes,a={},o={},l={};for(let c in r){let h=Au[c]||c.toLowerCase();a[h]=r[c]}for(let c in e.attributes){let h=Au[c]||c.toLowerCase();if(r[c]!==void 0){let u=n.accessors[e.attributes[c]],d=Jr[u.componentType];l[h]=d.name,o[h]=u.normalized===!0}}return t.getDependency("bufferView",s).then(function(c){return new Promise(function(h,u){i.decodeDracoFile(c,function(d){for(let f in d.attributes){let _=d.attributes[f],x=o[f];if(x!==void 0)_.normalized=x}h(d)},a,l,zn,u)})})}}class fm{constructor(){this.name=ct.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0)e.channel=t.texCoord;if(t.offset!==void 0)e.offset.fromArray(t.offset);if(t.rotation!==void 0)e.rotation=t.rotation;if(t.scale!==void 0)e.repeat.fromArray(t.scale);if(t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}}class pm{constructor(){this.name=ct.KHR_MESH_QUANTIZATION}}class Cu extends es{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let r=0;r!==i;r++)t[r]=n[s+r];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,o=a*2,l=a*3,c=i-t,h=(n-t)/c,u=h*h,d=u*h,f=e*l,_=f-l,x=-2*d+3*u,p=d-u,m=1-x,v=p-u+h;for(let w=0;w!==a;w++){let b=r[_+w+a],T=r[_+w+o]*c,E=r[f+w+a],g=r[f+w]*c;s[w]=m*b+v*T+x*E+p*g}return s}}var dv=new Ft;class mm extends Cu{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return dv.fromArray(s).normalize().toArray(s),s}}var ni={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Jr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Vp={9728:Tn,9729:an,9984:Dr,9985:el,9986:La,9987:ui},Wp={33071:Lr,33648:Qo,10497:Ti},bu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Au={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Rs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},fv={CUBICSPLINE:void 0,LINEAR:ol,STEP:Sh},wu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function pv(e){if(e.DefaultMaterial===void 0)e.DefaultMaterial=new yn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:wi});return e.DefaultMaterial}function rr(e,t,n){for(let i in n.extensions)if(e[i]===void 0)t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[i]=n.extensions[i]}function Ni(e,t){if(t.extras!==void 0)if(typeof t.extras==="object")Object.assign(e.userData,t.extras);else console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras)}function mv(e,t,n){let i=!1,s=!1,r=!1;for(let c=0,h=t.length;c<h;c++){let u=t[c];if(u.POSITION!==void 0)i=!0;if(u.NORMAL!==void 0)s=!0;if(u.COLOR_0!==void 0)r=!0;if(i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(e);let a=[],o=[],l=[];for(let c=0,h=t.length;c<h;c++){let u=t[c];if(i){let d=u.POSITION!==void 0?n.getDependency("accessor",u.POSITION):e.attributes.position;a.push(d)}if(s){let d=u.NORMAL!==void 0?n.getDependency("accessor",u.NORMAL):e.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?n.getDependency("accessor",u.COLOR_0):e.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];if(i)e.morphAttributes.position=h;if(s)e.morphAttributes.normal=u;if(r)e.morphAttributes.color=d;return e.morphTargetsRelative=!0,e})}function gv(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,i=t.weights.length;n<i;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let i=0,s=n.length;i<s;i++)e.morphTargetDictionary[n[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function _v(e){let t,n=e.extensions&&e.extensions[ct.KHR_DRACO_MESH_COMPRESSION];if(n)t="draco:"+n.bufferView+":"+n.indices+":"+Eu(n.attributes);else t=e.indices+":"+Eu(e.attributes)+":"+e.mode;if(e.targets!==void 0)for(let i=0,s=e.targets.length;i<s;i++)t+=":"+Eu(e.targets[i]);return t}function Eu(e){let t="",n=Object.keys(e).sort();for(let i=0,s=n.length;i<s;i++)t+=n[i]+":"+e[n[i]]+";";return t}function Ru(e){switch(e){case Int8Array:return 0.007874015748031496;case Uint8Array:return 0.00392156862745098;case Int16Array:return 0.00003051850947599719;case Uint16Array:return 0.000015259021896696422;default:throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function xv(e){if(e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0)return"image/jpeg";if(e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0)return"image/webp";if(e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0)return"image/ktx2";return"image/png"}var yv=new Ae;class gm{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new uv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let o=a.match(/Version\/(\d+)/);i=n&&o?parseInt(o[1],10):-1,s=a.indexOf("Firefox")>-1,r=s?a.match(/Firefox\/([0-9]+)\./)[1]:-1}if(typeof createImageBitmap>"u"||n&&i<17||s&&r<98)this.textureLoader=new wl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache);else this.textureLoader=new Rl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache);if(this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Za(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),this.options.withCredentials||this.options.crossOrigin==="use-credentials")this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let a={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return rr(s,a,i),Ni(a,i),Promise.all(n._invokeAll(function(o){return o.afterRoot&&o.afterRoot(a)})).then(function(){for(let o of a.scenes)o.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i].joints;for(let a=0,o=r.length;a<o;a++)e[r[a]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let r=e[i];if(r.mesh!==void 0){if(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0)n[r.mesh].isSkinnedMesh=!0}if(r.camera!==void 0)this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){if(t===void 0)return;if(e.refs[t]===void 0)e.refs[t]=e.uses[t]=0;e.refs[t]++}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(r,a)=>{let o=this.associations.get(r);if(o!=null)this.associations.set(a,o);for(let[l,c]of r.children.entries())s(c,a.children[l])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ct.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(Es.resolveURL(t.uri,i.path),s,void 0,function(){r(Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let r=bu[i.type],a=Jr[i.componentType],o=i.normalized===!0,l=new a(i.count*r);return Promise.resolve(new _t(l,r,o))}let s=[];if(i.bufferView!==void 0)s.push(this.getDependency("bufferView",i.bufferView));else s.push(null);if(i.sparse!==void 0)s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView));return Promise.all(s).then(function(r){let a=r[0],o=bu[i.type],l=Jr[i.componentType],c=l.BYTES_PER_ELEMENT,h=c*o,u=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,_,x;if(d&&d!==h){let p=Math.floor(u/d),m="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,v=t.cache.get(m);if(!v)_=new l(a,p*d,i.count*d/c),v=new Va(_,d/c),t.cache.add(m,v);x=new Fr(v,o,u%d/c,f)}else{if(a===null)_=new l(i.count*o);else _=new l(a,u,i.count*o);x=new _t(_,o,f)}if(i.sparse!==void 0){let p=bu.SCALAR,m=Jr[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,w=i.sparse.values.byteOffset||0,b=new m(r[1],v,i.sparse.count*p),T=new l(r[2],w,i.sparse.count*o);if(a!==null)x=new _t(x.array.slice(),x.itemSize,x.normalized);x.normalized=!1;for(let E=0,g=b.length;E<g;E++){let y=b[E];if(x.setX(y,T[E*o]),o>=2)x.setY(y,T[E*o+1]);if(o>=3)x.setZ(y,T[E*o+2]);if(o>=4)x.setW(y,T[E*o+3]);if(o>=5)throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}x.normalized=f}return x})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,r=t.images[s],a=this.textureLoader;if(r.uri){let o=n.manager.getHandler(r.uri);if(o!==null)a=o}return this.loadTextureImage(e,s,a)}loadTextureImage(e,t,n){let i=this,s=this.json,r=s.textures[e],a=s.images[t],o=(a.uri||a.bufferView)+":"+r.sampler;if(this.textureCache[o])return this.textureCache[o];let l=this.loadImageSource(t,n).then(function(c){if(c.flipY=!1,c.name=r.name||a.name||"",c.name===""&&typeof a.uri==="string"&&a.uri.startsWith("data:image/")===!1)c.name=a.uri;let u=(s.samplers||{})[r.sampler]||{};return c.magFilter=Vp[u.magFilter]||an,c.minFilter=Vp[u.minFilter]||ui,c.wrapS=Wp[u.wrapS]||Ti,c.wrapT=Wp[u.wrapT]||Ti,c.generateMipmaps=!c.isCompressedTexture&&c.minFilter!==Tn&&c.minFilter!==an,i.associations.set(c,{textures:e}),c}).catch(function(){return null});return this.textureCache[o]=l,l}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then((u)=>u.clone());let r=i.images[e],a=self.URL||self.webkitURL,o=r.uri||"",l=!1,c;if(t.isKTX2Loader===!0&&r.bufferView!==void 0)c=n.getDependency("bufferView",r.bufferView).then(function(u){return new Promise(function(d,f){t.parse(u,d,f)})});else{if(r.bufferView!==void 0)o=n.getDependency("bufferView",r.bufferView).then(function(u){l=!0;let d=new Blob([u],{type:r.mimeType});return o=a.createObjectURL(d),o});else if(r.uri===void 0)throw Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");c=Promise.resolve(o).then(function(u){return new Promise(function(d,f){let _=d;if(t.isImageBitmapLoader===!0)_=function(x){let p=new tn(x);p.needsUpdate=!0,d(p)};t.load(Es.resolveURL(u,s.path),_,void 0,f)})})}let h=c.then(function(u){if(l===!0)a.revokeObjectURL(o);return Ni(u,r),u.userData.mimeType=r.mimeType||xv(r.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",o),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0)r=r.clone(),r.channel=n.texCoord;if(s.extensions[ct.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[ct.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let o=s.associations.get(r);r=s.extensions[ct.KHR_TEXTURE_TRANSFORM].extendTexture(r,a),s.associations.set(r,o)}}if(i!==void 0)r.colorSpace=i;return e[t]=r,r})}assignFinalMaterial(e){let{geometry:t,material:n}=e,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,r=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,o=this.cache.get(a);if(!o)o=new Xa,In.prototype.copy.call(o,n),o.color.copy(n.color),o.map=n.map,o.sizeAttenuation=!1,this.cache.add(a,o);n=o}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,o=this.cache.get(a);if(!o)o=new Wa,In.prototype.copy.call(o,n),o.color.copy(n.color),o.map=n.map,this.cache.add(a,o);n=o}if(i||s||r){let a="ClonedMaterial:"+n.uuid+":";if(i)a+="derivative-tangents:";if(s)a+="vertex-colors:";if(r)a+="flat-shading:";let o=this.cache.get(a);if(!o){if(o=n.clone(),s)o.vertexColors=!0;if(r)o.flatShading=!0;if(i){if(o.normalScale)o.normalScale.y*=-1;if(o.clearcoatNormalScale)o.clearcoatNormalScale.y*=-1}this.cache.add(a,o),this.associations.set(o,this.associations.get(n))}n=o}e.material=n}getMaterialType(){return yn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],r,a={},o=s.extensions||{},l=[];if(o[ct.KHR_MATERIALS_UNLIT]){let h=i[ct.KHR_MATERIALS_UNLIT];r=h.getMaterialType(),l.push(h.extendParams(a,s,t))}else{let h=s.pbrMetallicRoughness||{};if(a.color=new Re(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){let u=h.baseColorFactor;a.color.setRGB(u[0],u[1],u[2],zn),a.opacity=u[3]}if(h.baseColorTexture!==void 0)l.push(t.assignTexture(a,"map",h.baseColorTexture,xs));if(a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0)l.push(t.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture));r=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,a)})))}if(s.doubleSided===!0)a.side=xt;let c=s.alphaMode||wu.OPAQUE;if(c===wu.BLEND)a.transparent=!0,a.depthWrite=!1;else if(a.transparent=!1,c===wu.MASK)a.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:0.5;if(s.normalTexture!==void 0&&r!==Hn){if(l.push(t.assignTexture(a,"normalMap",s.normalTexture)),a.normalScale=new _e(1,1),s.normalTexture.scale!==void 0){let h=s.normalTexture.scale;a.normalScale.set(h,h)}}if(s.occlusionTexture!==void 0&&r!==Hn){if(l.push(t.assignTexture(a,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0)a.aoMapIntensity=s.occlusionTexture.strength}if(s.emissiveFactor!==void 0&&r!==Hn){let h=s.emissiveFactor;a.emissive=new Re().setRGB(h[0],h[1],h[2],zn)}if(s.emissiveTexture!==void 0&&r!==Hn)l.push(t.assignTexture(a,"emissiveMap",s.emissiveTexture,xs));return Promise.all(l).then(function(){let h=new r(a);if(s.name)h.name=s.name;if(Ni(h,s),t.associations.set(h,{materials:e}),s.extensions)rr(i,h,s);return h})}createUniqueName(e){let t=bt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(a){return n[ct.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(o){return Xp(o,a,t)})}let r=[];for(let a=0,o=e.length;a<o;a++){let l=e[a],c=_v(l),h=i[c];if(h)r.push(h.promise);else{let u;if(l.extensions&&l.extensions[ct.KHR_DRACO_MESH_COMPRESSION])u=s(l);else u=Xp(new Ot,l,t);if(l.mode===ni.TRIANGLE_STRIP)u=u.then((d)=>Su(d,Na));else if(l.mode===ni.TRIANGLE_FAN)u=u.then((d)=>Su(d,Nr));i[c]={primitive:l,promise:u},r.push(u)}}return Promise.all(r)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],r=s.primitives,a=[];for(let o=0,l=r.length;o<l;o++){let c=r[o].material===void 0?pv(this.cache):this.getDependency("material",r[o].material);a.push(c)}return a.push(t.loadGeometries(r)),Promise.all(a).then(async function(o){let l=o.slice(0,o.length-1),c=o[o.length-1],h=[];for(let d=0,f=c.length;d<f;d++){let _=c[d],x=r[d],p,m=l[d];if(x.mode===ni.TRIANGLES||x.mode===ni.TRIANGLE_STRIP||x.mode===ni.TRIANGLE_FAN||x.mode===void 0){let v=s.isSkinnedMesh===!0,w=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");if(v&&w===!1)console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.");if(p=v&&w?new Or(_,m):new st(_,m),p.isSkinnedMesh===!0)p.normalizeSkinWeights()}else if(x.mode===ni.LINES)p=new ul(_,m);else if(x.mode===ni.LINE_STRIP)p=new zr(_,m);else if(x.mode===ni.LINE_LOOP)p=new dl(_,m);else if(x.mode===ni.POINTS)p=new fl(_,m);else throw Error("THREE.GLTFLoader: Primitive mode unsupported: "+x.mode);if(Object.keys(p.geometry.morphAttributes).length>0)gv(p,s);if(p.name=t.createUniqueName(s.name||"mesh_"+e),Ni(p,s),x.extensions)rr(i,p,x);t.assignFinalMaterial(p),h.push(p)}for(let d=0,f=h.length;d<f;d++)t.associations.set(h[d],{meshes:e,primitives:d});if(h.length===1){if(s.extensions)rr(i,h[0],s);return h[0]}let u=new Vt;if(s.extensions)rr(i,u,s);t.associations.set(u,{meshes:e});for(let d=0,f=h.length;d<f;d++)u.add(h[d]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}if(n.type==="perspective")t=new _n(Wt.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2000000);else if(n.type==="orthographic")t=new Vr(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar);if(n.name)t.name=this.createUniqueName(n.name);return Ni(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));if(t.inverseBindMatrices!==void 0)n.push(this.getDependency("accessor",t.inverseBindMatrices));else n.push(null);return Promise.all(n).then(function(i){let s=i.pop(),r=i,a=[],o=[];for(let l=0,c=r.length;l<c;l++){let h=r[l];if(h){a.push(h);let u=new Ae;if(s!==null)u.fromArray(s.array,l*16);o.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Zs(a,o)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,r=[],a=[],o=[],l=[],c=[];for(let h=0,u=i.channels.length;h<u;h++){let d=i.channels[h],f=i.samplers[d.sampler],_=d.target,x=_.node,p=i.parameters!==void 0?i.parameters[f.input]:f.input,m=i.parameters!==void 0?i.parameters[f.output]:f.output;if(_.node===void 0)continue;r.push(this.getDependency("node",x)),a.push(this.getDependency("accessor",p)),o.push(this.getDependency("accessor",m)),l.push(f),c.push(_)}return Promise.all([Promise.all(r),Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c)]).then(function(h){let u=h[0],d=h[1],f=h[2],_=h[3],x=h[4],p=[];for(let v=0,w=u.length;v<w;v++){let b=u[v],T=d[v],E=f[v],g=_[v],y=x[v];if(b===void 0)continue;if(b.updateMatrix)b.updateMatrix();let P=n._createAnimationTracks(b,T,E,g,y);if(P)for(let D=0;D<P.length;D++)p.push(P[D])}let m=new bl(s,void 0,p);return Ni(m,i),m})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];if(i.mesh===void 0)return null;return n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);if(i.weights!==void 0)r.traverse(function(a){if(!a.isMesh)return;for(let o=0,l=i.weights.length;o<l;o++)a.morphTargetInfluences[o]=i.weights[o]});return r})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),r=[],a=i.children||[];for(let l=0,c=a.length;l<c;l++)r.push(n.getDependency("node",a[l]));let o=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),o]).then(function(l){let c=l[0],h=l[1],u=l[2];if(u!==null)c.traverse(function(d){if(!d.isSkinnedMesh)return;d.bind(u,yv)});for(let d=0,f=h.length;d<f;d++)c.add(h[d]);if(c.userData.pivot!==void 0&&h.length>0){let d=c.userData.pivot,f=h[0];c.pivot=new I().fromArray(d),c.position.x-=d[0],c.position.y-=d[1],c.position.z-=d[2],f.position.set(0,0,0),delete c.userData.pivot}return c})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],r=s.name?i.createUniqueName(s.name):"",a=[],o=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});if(o)a.push(o);if(s.camera!==void 0)a.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)}));return i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let c;if(s.isBone===!0)c=new Ys;else if(l.length>1)c=new Vt;else if(l.length===1)c=l[0];else c=new zt;if(c!==l[0])for(let h=0,u=l.length;h<u;h++)c.add(l[h]);if(s.name)c.userData.name=s.name,c.name=r;if(Ni(c,s),s.extensions)rr(n,c,s);if(s.matrix!==void 0){let h=new Ae;h.fromArray(s.matrix),c.applyMatrix4(h)}else{if(s.translation!==void 0)c.position.fromArray(s.translation);if(s.rotation!==void 0)c.quaternion.fromArray(s.rotation);if(s.scale!==void 0)c.scale.fromArray(s.scale)}if(!i.associations.has(c))i.associations.set(c,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let h=i.associations.get(c);i.associations.set(c,{...h})}return i.associations.get(c).nodes=e,c}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new Vt;if(n.name)s.name=i.createUniqueName(n.name);if(Ni(s,n),n.extensions)rr(t,s,n);let r=n.nodes||[],a=[];for(let o=0,l=r.length;o<l;o++)a.push(i.getDependency("node",r[o]));return Promise.all(a).then(function(o){for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u.parent!==null)s.add(kp(u));else s.add(u)}let l=(c)=>{let h=new Map;for(let[u,d]of i.associations)if(u instanceof In||u instanceof tn)h.set(u,d);return c.traverse((u)=>{let d=i.associations.get(u);if(d!=null)h.set(u,d)}),h};return i.associations=l(s),s})}_createAnimationTracks(e,t,n,i,s){let r=[],a=e.name?e.name:e.uuid,o=[];function l(d){if(d.morphTargetInfluences)o.push(d.name?d.name:d.uuid)}if(Rs[s.path]===Rs.weights){if(l(e),e.isGroup)e.children.forEach(l)}else o.push(a);let c;switch(Rs[s.path]){case Rs.weights:c=Ms;break;case Rs.rotation:c=Ss;break;case Rs.translation:case Rs.scale:c=tr;break;default:switch(n.itemSize){case 1:c=Ms;break;case 2:case 3:default:c=tr;break}break}let h=i.interpolation!==void 0?fv[i.interpolation]:ol,u=this._getArrayFromAccessor(n);for(let d=0,f=o.length;d<f;d++){let _=new c(o[d]+"."+Rs[s.path],t.array,u,h);if(i.interpolation==="CUBICSPLINE")this._createCubicSplineTrackInterpolant(_);r.push(_)}return r}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Ru(t.constructor),i=new Float32Array(t.length);for(let s=0,r=t.length;s<r;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){return new(this instanceof Ss?mm:Cu)(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function vv(e,t,n){let i=t.attributes,s=new ti;if(i.POSITION!==void 0){let o=n.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new I(l[0],l[1],l[2]),new I(c[0],c[1],c[2])),o.normalized){let h=Ru(Jr[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=t.targets;if(r!==void 0){let o=new I,l=new I;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=n.json.accessors[u.POSITION],f=d.min,_=d.max;if(f!==void 0&&_!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(_[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(_[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(_[2]))),d.normalized){let x=Ru(Jr[d.componentType]);l.multiplyScalar(x)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}e.boundingBox=s;let a=new kn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,e.boundingSphere=a}function Xp(e,t,n){let i=t.attributes,s=[];function r(a,o){return n.getDependency("accessor",a).then(function(l){e.setAttribute(o,l)})}for(let a in i){let o=Au[a]||a.toLowerCase();if(o in e.attributes)continue;s.push(r(i[a],o))}if(t.indices!==void 0&&!e.index){let a=n.getDependency("accessor",t.indices).then(function(o){e.setIndex(o)});s.push(a)}if(ot.workingColorSpace!==zn&&"COLOR_0"in i)console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ot.workingColorSpace}" not supported.`);return Ni(e,t),vv(e,t,n),Promise.all(s).then(function(){return t.targets!==void 0?mv(e,t.targets,n):e})}var _m={type:"change"},Pu={type:"start"},ym={type:"end"},Hl=new ji,xm=new Kn,Mv=Math.cos(70*Wt.DEG2RAD),un=new I,Nn=2*Math.PI,wt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Iu=0.000001;class Lu extends Il{constructor(e,t=null){super(e,t);if(this.state=wt.NONE,this.target=new I,this.cursor=new I,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=0.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ps.ROTATE,MIDDLE:ps.DOLLY,RIGHT:ps.PAN},this.touches={ONE:ms.ROTATE,TWO:ms.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new I,this._lastQuaternion=new Ft,this._lastTargetPosition=new I,this._quat=new Ft().setFromUnitVectors(e.up,new I(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ja,this._sphericalDelta=new ja,this._scale=1,this._panOffset=new I,this._rotateStart=new _e,this._rotateEnd=new _e,this._rotateDelta=new _e,this._panStart=new _e,this._panEnd=new _e,this._panDelta=new _e,this._dollyStart=new _e,this._dollyEnd=new _e,this._dollyDelta=new _e,this._dollyDirection=new I,this._mouse=new _e,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=bv.bind(this),this._onPointerDown=Sv.bind(this),this._onPointerUp=wv.bind(this),this._onContextMenu=Pv.bind(this),this._onMouseWheel=Av.bind(this),this._onKeyDown=Rv.bind(this),this._onTouchStart=Cv.bind(this),this._onTouchMove=Iv.bind(this),this._onMouseDown=Ev.bind(this),this._onMouseMove=Tv.bind(this),this._interceptControlDown=Lv.bind(this),this._interceptControlUp=Dv.bind(this),this.domElement!==null)this.connect(this.domElement);this.update()}set cursorStyle(e){if(this._cursorStyle=e,e==="grab")this.domElement.style.cursor="grab";else this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){if(this.state=wt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab")this.domElement.style.cursor=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){if(this._domElementKeyEvents!==null)this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(_m),this.update(),this.state=wt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;if(un.copy(t).sub(this.target),un.applyQuaternion(this._quat),this._spherical.setFromVector3(un),this.autoRotate&&this.state===wt.NONE)this._rotateLeft(this._getAutoRotationAngle(e));if(this.enableDamping)this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor;else this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi;let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;if(isFinite(n)&&isFinite(i)){if(n<-Math.PI)n+=Nn;else if(n>Math.PI)n-=Nn;if(i<-Math.PI)i+=Nn;else if(i>Math.PI)i-=Nn;if(n<=i)this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta));else this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)}if(this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0)this.target.addScaledVector(this._panOffset,this.dampingFactor);else this.target.add(this._panOffset);this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=r!=this._spherical.radius}if(un.setFromSpherical(this._spherical),un.applyQuaternion(this._quatInverse),t.copy(this.target).add(un),this.object.lookAt(this.target),this.enableDamping===!0)this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor);else this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0);if(this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){let a=un.length();r=this._clampDistance(a*this._scale);let o=a-r;this.object.position.addScaledVector(this._dollyDirection,o),this.object.updateMatrixWorld(),s=!!o}else if(this.object.isOrthographicCamera){let a=new I(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=o!==this.object.zoom;let l=new I(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),r=un.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;if(r!==null)if(this.screenSpacePanning)this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position);else if(Hl.origin.copy(this.object.position),Hl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Hl.direction))<Mv)this.object.lookAt(this.target);else xm.setFromNormalAndCoplanarPoint(this.object.up,this.target),Hl.intersectPlane(xm,this.target)}else if(this.object.isOrthographicCamera){let r=this.object.zoom;if(this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom)this.object.updateProjectionMatrix(),s=!0}if(this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>Iu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Iu||this._lastTargetPosition.distanceToSquared(this.target)>Iu)return this.dispatchEvent(_m),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0;return!1}_getAutoRotationAngle(e){if(e!==null)return Nn/60*this.autoRotateSpeed*e;else return Nn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*0.01);return Math.pow(0.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){un.setFromMatrixColumn(t,0),un.multiplyScalar(-e),this._panOffset.add(un)}_panUp(e,t){if(this.screenSpacePanning===!0)un.setFromMatrixColumn(t,1);else un.setFromMatrixColumn(t,0),un.crossVectors(this.object.up,un);un.multiplyScalar(e),this._panOffset.add(un)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let i=this.object.position;un.copy(i).sub(this.target);let s=un.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/n.clientHeight,this.object.matrix),this._panUp(2*t*s/n.clientHeight,this.object.matrix)}else if(this.object.isOrthographicCamera)this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix);else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1}_dollyOut(e){if(this.object.isPerspectiveCamera||this.object.isOrthographicCamera)this._scale/=e;else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1}_dollyIn(e){if(this.object.isPerspectiveCamera||this.object.isOrthographicCamera)this._scale*=e;else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),i=e-n.left,s=t-n.top,r=n.width,a=n.height;this._mouse.x=i/r*2-1,this._mouse.y=-(s/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Nn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Nn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){if(this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0)this._dollyOut(this._getZoomScale(this._dollyDelta.y));else if(this._dollyDelta.y<0)this._dollyIn(this._getZoomScale(this._dollyDelta.y));if(this._dollyStart.copy(this._dollyEnd),this.zoomToCursor)this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize();this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){if(this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0)this._dollyIn(this._getZoomScale(e.deltaY));else if(e.deltaY>0)this._dollyOut(this._getZoomScale(e.deltaY));this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateUp(Nn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(0,this.keyPanSpeed);t=!0;break;case this.keys.BOTTOM:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateUp(-Nn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(0,-this.keyPanSpeed);t=!0;break;case this.keys.LEFT:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateLeft(Nn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(this.keyPanSpeed,0);t=!0;break;case this.keys.RIGHT:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateLeft(-Nn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(-this.keyPanSpeed,0);t=!0;break}if(t)e.preventDefault(),this.update()}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._panStart.set(n,i)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,s=Math.sqrt(n*n+i*i);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){if(this.enableZoom)this._handleTouchStartDolly(e);if(this.enablePan)this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){if(this.enableZoom)this._handleTouchStartDolly(e);if(this.enableRotate)this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),i=0.5*(e.pageX+n.x),s=0.5*(e.pageY+n.y);this._rotateEnd.set(i,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Nn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Nn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,s=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let r=(e.pageX+t.x)*0.5,a=(e.pageY+t.y)*0.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(e){if(this.enableZoom)this._handleTouchMoveDolly(e);if(this.enablePan)this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){if(this.enableZoom)this._handleTouchMoveDolly(e);if(this.enableRotate)this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];if(t===void 0)t=new _e,this._pointerPositions[e.pointerId]=t;t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}if(e.ctrlKey&&!this._controlActive)n.deltaY*=10;return n}}function Sv(e){if(this.enabled===!1)return;if(this._pointers.length===0)this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp);if(this._isTrackingPointer(e))return;if(this._addPointer(e),e.pointerType==="touch")this._onTouchStart(e);else this._onMouseDown(e);if(this._cursorStyle==="grab")this.domElement.style.cursor="grabbing"}function bv(e){if(this.enabled===!1)return;if(e.pointerType==="touch")this._onTouchMove(e);else this._onMouseMove(e)}function wv(e){switch(this._removePointer(e),this._pointers.length){case 0:if(this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(ym),this.state=wt.NONE,this._cursorStyle==="grab")this.domElement.style.cursor="grab";break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y});break}}function Ev(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ps.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=wt.DOLLY;break;case ps.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=wt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=wt.ROTATE}break;case ps.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=wt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=wt.PAN}break;default:this.state=wt.NONE}if(this.state!==wt.NONE)this.dispatchEvent(Pu)}function Tv(e){switch(this.state){case wt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case wt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case wt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e);break}}function Av(e){if(this.enabled===!1||this.enableZoom===!1||this.state!==wt.NONE)return;e.preventDefault(),this.dispatchEvent(Pu),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(ym)}function Rv(e){if(this.enabled===!1)return;this._handleKeyDown(e)}function Cv(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case ms.ROTATE:if(this.enableRotate===!1){this.state=wt.NONE;break}this._handleTouchStartRotate(e),this.state=wt.TOUCH_ROTATE;break;case ms.PAN:if(this.enablePan===!1){this.state=wt.NONE;break}this._handleTouchStartPan(e),this.state=wt.TOUCH_PAN;break;default:this.state=wt.NONE}break;case 2:switch(this.touches.TWO){case ms.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=wt.TOUCH_DOLLY_PAN;break;case ms.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=wt.TOUCH_DOLLY_ROTATE;break;default:this.state=wt.NONE}break;default:this.state=wt.NONE}if(this.state!==wt.NONE)this.dispatchEvent(Pu)}function Iv(e){switch(this._trackPointer(e),this.state){case wt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case wt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case wt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case wt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=wt.NONE}}function Pv(e){if(this.enabled===!1)return;e.preventDefault()}function Lv(e){if(e.key==="Control")this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0})}function Dv(e){if(e.key==="Control")this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0})}class Du extends Ur{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let e=new Ci;e.deleteAttribute("uv");let t=new yn({side:En}),n=new yn,i=new Gr(16777215,900,28,2);i.position.set(0.418,16.199,0.3),this.add(i);let s=new st(e,t);s.position.set(-0.757,13.219,0.717),s.scale.set(31.713,28.305,28.591),this.add(s);let r=new Br(e,n,6),a=new zt;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-0.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),r.setMatrixAt(0,a.matrix),a.position.set(-5.607,-0.754,-0.758),a.rotation.set(0,0.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),r.setMatrixAt(1,a.matrix),a.position.set(6.167,0.857,7.803),a.rotation.set(0,0.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),r.setMatrixAt(2,a.matrix),a.position.set(-2.017,0.018,6.124),a.rotation.set(0,0.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),r.setMatrixAt(3,a.matrix),a.position.set(2.291,-0.756,-2.621),a.rotation.set(0,-0.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),r.setMatrixAt(4,a.matrix),a.position.set(-2.193,-0.369,-5.547),a.rotation.set(0,0.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),r.setMatrixAt(5,a.matrix),this.add(r);let o=new st(e,jr(50));o.position.set(-16.116,14.37,8.208),o.scale.set(0.1,2.428,2.739),this.add(o);let l=new st(e,jr(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(0.1,2.425,2.751),this.add(l);let c=new st(e,jr(17));c.position.set(14.904,12.198,-1.832),c.scale.set(0.15,4.265,6.331),this.add(c);let h=new st(e,jr(43));h.position.set(-0.462,8.89,14.52),h.scale.set(4.38,5.441,0.088),this.add(h);let u=new st(e,jr(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,0.1),this.add(u);let d=new st(e,jr(100));d.position.set(0,20,0),d.scale.set(1,0.1,1),this.add(d)}dispose(){super.dispose();let e=new Set;this.traverse((t)=>{if(t.isMesh)e.add(t.geometry),e.add(t.material)});for(let t of e)t.dispose()}}function jr(e){return new Ml({color:0,emissive:16777215,emissiveIntensity:e})}var Vl=Math.hypot(0.35,1),Nv=new I(0.35/Vl,-1/Vl,0),Uv=new I(1/Vl,0.35/Vl,0),vm=0.52,Mm=0.54,Gl=(e)=>new I(...e),Xe={pocket:{w:[0.635,1.45,0.705],d:[-0.9,-0.02,0.4],p:[-0.1,0,-1],e:[1,-0.05,-0.25],c:0.16,s:-0.1,t:0.05,g:0},exit:{w:[1.14,1.46,0.47],d:[-0.9,-0.02,0.43],p:[-0.1,0,-1],e:[1,-0.05,-0.35],c:0.02,s:-0.06,t:0.05,g:0},hang:{w:[1.12,1.17,0.2],d:[0.16,-1,0.1],p:[-0.45,0,-0.9],e:[0.8,0.1,-1],c:0.12,s:0.12,t:0.15,g:0},up:{w:[1.2,2.42,0.42],d:[0.12,1,0.08],p:[0,-0.05,1],e:[0.9,-0.7,-0.1],c:0.02,s:0.3,t:-0.1,g:0},clap:{w:[0.42,1.66,1.02],d:[-0.1,0.62,0.72],p:[-1,0.05,0.1],e:[1,-0.5,0.1],c:0.06,s:0.1,t:0,g:1},reach:{w:[1.02,2.32,0.3],d:[-0.35,0.85,-0.25],p:[-0.8,0,-0.4],e:[1,0.1,0.2],c:0,s:0.2,t:-0.2,g:0},chin:{w:[0.36,2.08,1.1],d:[-0.2,0.95,-0.1],p:[-0.35,0,-1],e:[1,-0.7,0.1],c:0.55,s:-0.05,t:-0.2,g:0.5},across:{w:[0.62,1.62,1.02],d:[-1,0.05,0.2],p:[0,-0.2,-1],e:[1,-0.3,0.1],c:0.1,s:-0.05,t:0.1,g:0.5},belly:{w:[0.6,1.5,1.04],d:[-0.95,-0.15,0.18],p:[0,0,-1],e:[1,0.1,0.1],c:0.12,s:0.1,t:0.1,g:0.4},cheeks:{w:[0.92,2.12,0.84],d:[-0.12,1,0.06],p:[-0.85,0,0.5],e:[1,-0.7,0.1],c:0.06,s:0.16,t:-0.1,g:0.3},cheer:{w:[1.26,2.28,0.46],d:[0.42,0.95,0.1],p:[0,-0.05,1],e:[1,-0.6,-0.1],c:0.02,s:0.26,t:-0.1,g:0},hips:{w:[1.06,1.36,0.4],d:[-0.75,-0.45,0.45],p:[-0.3,-0.3,-1],e:[1,0.15,-0.5],c:0.55,s:-0.05,t:0.1,g:0},droop:{w:[1.02,1.1,0.42],d:[0.02,-1,0.16],p:[-0.5,0,-0.85],e:[0.8,0.1,-1],c:0.25,s:0,t:0.2,g:0.3},dance:{w:[1.08,1.62,0.62],d:[0.25,0.45,0.8],p:[-0.4,-0.8,0.2],e:[0.9,-0.6,-0.3],c:0.35,s:0.2,t:0.1,g:0}},ns=new I,Qr=new I,Sm=new I,bm=new Ae,Fv=new Ae,wm=new Ft,Em=new Ft;function Nu(e,t,n){if(ns.copy(e).normalize(),Qr.copy(t).addScaledVector(ns,-t.dot(ns)),Qr.lengthSq()<0.00001)Qr.set(ns.y,-ns.x,0.01);return Qr.normalize(),Sm.crossVectors(ns,Qr),n.makeBasis(ns,Qr,Sm)}class Wl{constructor(e,t,n){this.k=t==="L"?1:-1;let i=(s)=>e[s];this.sh=i("sh"+t),this.el=i("el"+t),this.ha=i("ha"+t),this.f=[0,1,2,3].map((s)=>[i(`f${t}${s}a`),i(`f${t}${s}b`)]),this.now={},this.vel={},this.lag=0,this.lv=0,this.d0=Nv.clone(),this.o0=Uv.clone(),this.d0.x*=this.k,this.o0.x*=this.k,this.p0=this.o0.clone().negate(),this.curl=new I().crossVectors(this.d0,this.p0).normalize(),this.fan=new I().crossVectors(this.d0,new I(0,0,1)).normalize(),this.shHome=this.sh.position.clone(),this.elHome=this.el.position.clone(),this.haHome=this.ha.position.clone(),this.set(Xe[n])}set(e){for(let t in e)this.now[t]=Array.isArray(e[t])?[...e[t]]:e[t],this.vel[t]=Array.isArray(e[t])?e[t].map(()=>0):0}go(e,t,n=1){let i=130*n*n,s=19.5*n,r=(o,l,c)=>(l+=((c-o)*i-l*s)*t,[o+l*t,l]);for(let o in e)if(Array.isArray(e[o]))for(let l=0;l<3;l++)[this.now[o][l],this.vel[o][l]]=r(this.now[o][l],this.vel[o][l],e[o][l]);else[this.now[o],this.vel[o]]=r(this.now[o],this.vel[o],e[o]);if(this.stop){for(let[o,l]of this.stop)if(this.now[o][0]<l){if(o==="w")this.lv-=this.vel.w[0]*0.8;this.now[o][0]=l,this.vel[o][0]=0}}let a=-(this.vel.w[1]*0.1+this.vel.w[2]*0.08);this.lv+=((a-this.lag)*210-this.lv*13)*t,this.lag+=this.lv*t}inside(){let e=Xe.exit.w,t=Xe.pocket.w,n=this.now.w,i=t.map((r,a)=>r-e[a]),s=Wt.clamp(i.reduce((r,a,o)=>r+a*(n[o]-e[o]),0)/i.reduce((r,a)=>r+a*a,0),0,1);return this.tuck=ce(0.26,0.1,Math.hypot(...i.map((r,a)=>e[a]+r*s-n[a])))}solve(e,t,n){let i=this.inside();this.sh.position.copy(this.shHome),this.sh.position.x+=this.k*0.1*this.now.g,this.sh.position.z+=0.2*this.now.g,this.sh.updateWorldMatrix(!1,!1);let s=this.k,r=this.now,a=bm.copy(e.matrixWorld).invert(),o=new I().setFromMatrixPosition(this.sh.matrixWorld).applyMatrix4(a),l=Gl([r.w[0]*s,r.w[1],r.w[2]]),c=l.clone();c.y+=this.lift??0;let h=Gl([r.d[0]*s,r.d[1],r.d[2]]);if(i)c.lerp(ns.copy(l).add(n).applyMatrix4(t),i),h.normalize().lerp(ns.copy(h).transformDirection(t),i);let u=c.clone().sub(o),d=u.length(),f=Wt.clamp(d/(vm+Mm)*1.002,1+0.15*this.now.g,1.2),_=vm*f,x=Mm*f,p=Math.min(d,(_+x)*0.999),m=u.normalize(),v=Gl([r.e[0]*s,r.e[1],r.e[2]]);v.addScaledVector(m,-v.dot(m)).normalize();let w=Wt.clamp((_*_+p*p-x*x)/(2*_*p),-1,1),b=o.clone().addScaledVector(m,_*w).addScaledVector(v,_*Math.sqrt(1-w*w)),T=o.clone().addScaledVector(m,p);this.bend=1-Wt.clamp((_*_+x*x-p*p)/(2*_*x),-1,1)*-1,this.bend=Wt.clamp(this.bend/1.6,0,1),this.el.position.copy(this.elHome).multiplyScalar(f),this.ha.position.copy(this.haHome).multiplyScalar(f);let E=Fv.copy(Nu(this.d0,this.o0,new Ae)).invert(),g=(O,U,N)=>new Ft().setFromRotationMatrix(Nu(O,U,new Ae).multiply(N));this.sh.parent.getWorldQuaternion(wm).premultiply(Em.setFromRotationMatrix(bm));let y=g(b.clone().sub(o),v,E),P=g(T.clone().sub(b),v,E),D=Nu(this.d0,this.p0,new Ae).invert(),C=g(h,Gl([r.p[0]*s,r.p[1],r.p[2]]),D);this.sh.quaternion.copy(wm.invert()).multiply(y),this.el.quaternion.copy(y).invert().multiply(P),this.ha.quaternion.copy(P).invert().multiply(C),this.qs=y,this.qe=P,this.f.forEach(([O,U],N)=>{let W=N===3,Q=(W?r.t:r.c*(1+0.1*N))+this.lag*(W?0.4:1);O.quaternion.setFromAxisAngle(this.curl,Q*1).multiply(Em.setFromAxisAngle(this.fan,W?-0.95*i:(N-1)*r.s)),U.quaternion.setFromAxisAngle(this.curl,Q*1.35)})}}var is=(e,t)=>{for(let[n,i]of e)if(t<n)return i;return e[e.length-1][1]},ss=(e,t,n)=>{let i={};for(let s in e)i[s]=Array.isArray(e[s])?e[s].map((r,a)=>r+(t[s][a]-r)*n):e[s]+(t[s]-e[s])*n;return i};var{PI:ea,sin:ii,cos:Cs,max:Am,abs:Mw}=Math,Rm=1.06,rs={dance:5.2,jump:1.55,spin:2.35,wave:2.9,clap:3.1,hoodUp:3.1,hoodDown:2.6},Cm=[["w",0.138],["d",-0.09]];function Tm(e){let t=e-Math.floor(e);if(t<0.6){let i=t/0.6;return{z:0.3*(1-2*i),y:0,r:-0.195*ce(0.19,0,i)+0.24*ce(0.75,1,i)}}let n=(t-0.6)/0.4;return{z:0.6*ce(0,1,n)-0.3,y:0.11*ii(ea*n)**2,r:0.24*ce(0.54,0,n)-0.195*ce(0.54,1,n)}}function Im(e){let t=new Map;for(let[i,s]of e){let r=Math.round(s*120);if(!t.has(r)||t.get(r)[0]>i)t.set(r,[i,s])}let n=Array.from(t.values());return(i)=>{let s=Cs(i),r=ii(i),a=1/0;for(let[o,l]of n)a=Math.min(a,0.42+(o-0.42)*s-l*r);return-a}}function Pm(e){let t=e*2*ea,n=ii(t-0.31);function i(s){let r=-s*Cs(t+0.27),a=Am(0,r);return{...Xe.hang,w:[1.09-0.065*r,1.105+0.13*r*r+0.085*a,0.07+0.48*r],d:[0.08-0.23*r,-1+0.18*a,0.08+0.55*r],p:[-0.94,-0.12,-0.34],e:[0.63,0.02,-1],c:0.16+0.062*r,s:0.09-0.044*a,g:0.22*a}}return{left:i(1),right:i(-1),feet:[Tm(e),Tm(e+0.5)],bob:-0.032*Cs(2*t-0.75),sway:0.067*n,lean:0.037*n,twist:0.158*Cs(t-0.22),nod:0.028*Cs(2*t-0.91),yaw:-0.105*Cs(t-0.4),tilt:0.027*n}}var Xl=[0.73,1.095,1.46,1.94,2.29];function Lm(e){let t=0;for(let o=1;o<Xl.length;o++)if(e>(Xl[o]+Xl[o-1])*0.5)t=o;let n=e-Xl[t],i=[1,0.76,0.85,1,0.72][t],s=n<0?ce(-0.156,-0.043,n):ce(0.159,0.024,n),r=ce(-0.035,0.032,n)*ce(0.166,0.032,n),a=(o)=>({...Xe.clap,w:[0.42+0.11*i-(0.405+0.11*i)*s,1.68+0.064*ii(e*4)+0.052*s+o*0.018,0.91+0.118*s],d:[0.18-0.3*s,0.61+0.09*s,0.75],c:0.084*(1-s),s:0.13-0.09*s});return{left:a(1),right:a(-1),impact:r*i,tilt:0.06*ii(e*4)}}function Dm(e){let t=ce(0,0.46,e)*ce(rs.dance,4.54,e),n=(e-0.28)*ea*2.02,i=ii(n),s=ii(n+0.35),r=ce(1.4,2.13,e)*ce(3.67,3.07,e),a=ce(3.38,4,e),o=(c)=>{let h=Am(0,-c*i)**2*t;return{y:0.12*h,x:c*0.108*h,z:(0.19+0.085*c)*h,r:-0.147*h,yaw:c*0.246*h}};function l(c){let h=c*ii(n+0.22),u=0.5+0.5*h,d={...Xe.dance,w:[1.13-0.13*u,1.42+0.61*u,0.42+0.37*u],d:[0.36-0.68*u,0.12+0.62*u,0.72],p:[-0.74,-0.53,0.21],c:0.4-0.31*u},f={...Xe.cheer,w:[1.18+0.22*u,1.71+0.66*u,0.26+0.21*u],d:[0.76,0.21+0.69*u,0.13]},_=c===1?{...Xe.up,w:[1.16,2.37+0.11*u,0.35]}:Xe.hips;return ss(ss(d,f,r),_,a)}return{left:l(1),right:l(-1),feet:[o(1),o(-1)],sway:0.165*s*t,lean:0.109*s*t,twist:0.315*ii(n-0.45)*t,crouch:(0.043+0.041*Cs(n*2-0.64))*t,yaw:-0.244*ii(n-0.68)*t,tilt:-0.185*ii(n-0.3)*t,nod:(0.028+0.065*Cs(n*2-1.23))*t}}function Nm(e){let t=ce(0.04,0.39,e)*ce(0.67,0.39,e),n=ce(0.39,1.2,e),i=ce(0.94,1.22,e)*ce(1.63,1.22,e),s=ce(0.86,1.26,e)*ce(2.29,1.84,e),r=ii(ea*n),a=-ea-0.115*t+ea*n+0.168*i,o=ce(0.14,0.62,e)*ce(1.18,0.7,e);return{yaw:a,head:0.69*o-0.23*i,twist:0.35*o-0.27*i,lean:0.09*t-0.097*r+0.073*s,tilt:0.13*s,crouch:0.078*t+0.068*i,left:ss({...Xe.hang,w:[1.12+0.35*r,1.22+0.48*r,0.16]},Xe.hips,s),right:ss({...Xe.hang,w:[1.12+0.29*r,1.22+0.36*r,0.21]},{...Xe.up,w:[1.14,2.31,0.49],d:[0.42,0.96,0.13]},s),feet:[{r:0.115*r,y:0.022*r,x:-0.095*r,yaw:-0.34*r,z:0.048*s},{r:0.24*r,y:0.125*r,x:0.19*r,yaw:0.42*r,z:-0.17*r-0.048*s}]}}async function Uu(e,t={}){let n=Math.min(innerWidth,innerHeight)<600,i=new cu({canvas:e,antialias:!0,alpha:!!t.clear,preserveDrawingBuffer:!!t.keep});i.setPixelRatio(Math.min(devicePixelRatio,2)),i.shadowMap.enabled=!0,i.shadowMap.type=Ko,i.toneMapping=Ca,i.toneMappingExposure=1.02;let s=new Ur;if(!t.clear)s.background=new Re("#c98f1c");s.environment=new Wr(i).fromScene(new Du,0.04).texture,s.environmentIntensity=0.36;let r=new _n(24,1,0.1,60);r.position.set(-4.6,2.55,10.9);let a=t.controls?new Lu(r,e):{target:new I,update(){r.lookAt(this.target)}};a.target.set(0,2.08,0),a.enableDamping=!0,a.enablePan=!1,a.minDistance=3.5,a.maxDistance=14,a.maxPolarAngle=1.62,a.update(),s.add(new El("#fff6e0","#a86f14",0.5));let o=new ws("#fff1dc",2.7);if(o.position.set(2.6,6.5,6.5),o.castShadow=!0,o.shadow.mapSize.setScalar(t.clear?1024:2048),o.shadow.radius=5,o.shadow.bias=-0.0006,o.shadow.normalBias=0.025,Object.assign(o.shadow.camera,{left:-2.6,right:2.6,top:3.2,bottom:-2.4,near:1,far:18}),o.target.position.set(0,1.5,0),s.add(o,o.target),t.clear)o.position.set(1,8.5,4.2);let l=new ws("#dff1ff",2);l.position.set(-4,4,-5),s.add(l);let c=new ws("#ffe3b0",0.7);c.position.set(-5,2,4),s.add(c);let h=new st(new $a(30,48),new vl({color:t.clear?"#000000":"#4a2c00",opacity:0.34}));if(h.rotation.x=-Math.PI/2,h.receiveShadow=!0,s.add(h),t.clear){let R=document.createElement("canvas");R.width=R.height=128;let H=R.getContext("2d"),q=H.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,"#0009"),q.addColorStop(0.45,"#0005"),q.addColorStop(1,"#0000"),H.fillStyle=q,H.fillRect(0,0,128,128),h.geometry=new Js(2.9,1.7),h.material=new Hn({map:new ml(R),transparent:!0,depthWrite:!1,toneMapped:!1}),h.position.y=0.004,h.receiveShadow=!1}function u(){let H=new Uint8Array(262144),q=new Float32Array(65536),J=9,pe=()=>(J=J*16807%2147483647)/2147483647;for(let Te=0;Te<9000;Te++){let tt=pe()*256,Tt=pe()*256,ft=pe()*6.28,Gt=3+pe()*6;for(let sn=0;sn<Gt;sn++)q[((Tt+Math.sin(ft)*sn+256)%256|0)*256+((tt+Math.cos(ft)*sn+256)%256|0)]+=0.5}let Ge=(Te,tt)=>Math.min(2,q[(tt+256)%256*256+(Te+256)%256]);for(let Te=0;Te<256;Te++)for(let tt=0;tt<256;tt++)H.set([128+40*(Ge(tt+1,Te)-Ge(tt-1,Te)),128+40*(Ge(tt,Te+1)-Ge(tt,Te-1)),90+70*Ge(tt,Te),255],(Te*256+tt)*4);let de=new Qi(H,256,256);return de.wrapS=de.wrapT=Ti,de.magFilter=an,de.minFilter=ui,de.generateMipmaps=!0,de.anisotropy=8,de.needsUpdate=!0,de}let d=new du,f=()=>[new I,new I],_=u(),x={uCage:{value:d.map},uBend:{value:[0,0]},uIn:{value:[0,0]},uPA:{value:[new I,new I]},uPB:{value:[new I,new I]},uFlop:{value:0},uRaise:{value:[0,0]},uSagU:{value:f()},uSagF:{value:f()}},p=`vec3 drape(vec3 p, vec3 n) {
    float th = atan(p.x, p.z); vec4 d = texture2D(uCage, vec2(th / 6.28318 + .5 + .0125, (2.12 - p.y) / 1.06 * (10. / 11.) + .5 / 11.));
    float on = smoothstep(2.2, 2.0, p.y), low = smoothstep(1.24, 1.30, p.y), k = max(d.w, .20 * exp(-pow((p.y - 1.36) / .10, 2.))) * on * low;
    float wave = sin(p.y * 47. + 2.3 * sin(th * 2. + 1.) + 1.1 * sin(th * 5.)), cross_ = sin(p.y * 29. + th * 7.);
        vec2 r = vec2(.60 - abs(p.x), 1.93 - p.y); float l = length(r), an = atan(r.x, r.y), up = p.x > 0. ? uRaise[0] : uRaise[1];   // creases fan out from the armpit
    float fan = sin(an * 10. + 2. * sin(l * 5.) + (p.z > 0. ? 0. : 1.4)) * smoothstep(.10, .26, l) * smoothstep(.85, .30, l) * (.011 + .020 * up);
    return p + d.xyz * on + n * fan * on + n * k * (.022 + .034 * wave + .014 * cross_); }`,m={hoodie:p+"vec3 wear(vec3 p, vec3 n) { return drape(p, n); }",pocket:p+`
  float shove(vec3 q, int i) { vec3 A = i == 0 ? uPA[0] : uPA[1], B = i == 0 ? uPB[0] : uPB[1]; vec2 ab = B.xy - A.xy; vec3 c = mix(A, B, clamp(dot(q.xy - A.xy, ab) / (dot(ab, ab) + 1e-5), 0., 1.));
    float d = max(0., length((q.xy - c.xy) * vec2(1., .85)) - .085); return max(0., c.z + .135 - q.z) * exp(-d * d / .0300) * (i == 0 ? uIn[0] : uIn[1]); }
  vec3 wear(vec3 p, vec3 n) { vec3 o = normalize(vec3(p.x * 1.35, 0., p.z * 1.56)), q = drape(p, o);
    float a = shove(q, 0), b = shove(q, 1), sewn = sin(1.5708 * clamp((.212 - abs(p.y - 1.465)) / .10, 0., 1.)), s = pow(a * a * a + b * b * b + 1e-9, 1. / 3.);
    float crease = s * .06 * sin(p.y * 60. + 9. * abs(p.x) + 2. * sin(p.x * 11.)) * smoothstep(.02, .12, s);
    return q + normalize(o + vec3(0., 0., 1.)) * (s + crease + uFlop * (.4 + abs(p.x))) * sewn; }`,sleeve:`vec3 wear(vec3 p, vec3 n) {
    float s = p.x > 0. ? 1. : -1.; int i = p.x > 0. ? 0 : 1; vec3 q = p - vec3(.64 * s, 1.95, -.04); vec3 D = vec3(.3304 * s, -.9439, 0.), O = vec3(.9439 * s, .3304, 0.);
    float a = dot(q, D), inner = .5 - .5 * dot(normalize(q - D * a + 1e-4), O), th = atan(q.z, dot(q, O)), b = i == 0 ? uBend[0] : uBend[1];
    float fold = exp(-pow((a - .53) / .17, 2.)) * b, rows = sin(a * 62. + 1.7 * sin(th * 2.) + .7 * sin(th * 5.));
    vec3 sag = mix(i == 0 ? uSagU[0] : uSagU[1], i == 0 ? uSagF[0] : uSagF[1], smoothstep(.38, .66, a)) * smoothstep(.02, .35, a) * smoothstep(1.03, .80, a);
    float under = max(0., dot(n, normalize(sag + 1e-5))) * length(sag) * 9.;
    return p + sag * (.35 + .65 * max(0., dot(n, normalize(sag + 1e-5)))) + n * (fold * inner * (.012 + .040 * rows) + fold * (1. - inner) * .02 + under * .016 * sin(a * 40. + 1.4 * sin(th * 3.))); }`};function v(R,H,q,J){return R.onBeforeCompile=(pe)=>{Object.assign(pe.uniforms,x,{uG:{value:_}}),pe.vertexShader=pe.vertexShader.replace("#include <common>",`#include <common>
        varying vec3 vO, vON; ${J==="hood"?"attribute vec3 aRest;":""} uniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${m[J]||""}`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        ${m[J]?`vec3 worn = wear(position, normal); { vec3 tA = normalize(cross(normal, abs(normal.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), tB = cross(normal, tA); float e = .008;
          vec3 nn = cross(wear(position + tA * e, normal) - worn, wear(position + tB * e, normal) - worn); objectNormal = normalize(nn) * sign(dot(nn, cross(tA, tB)) + 1e-9) * sign(dot(cross(tA, tB), normal)); }`:""}`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vO = ${J==="hood"?"aRest":"position"}; vON = ${J==="hood"?"normalize(aRest - vec3(0., 2.2, 0.))":"normal"}; ${m[J]?"transformed = worn;":""}`),pe.fragmentShader=pe.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vO, vON; uniform sampler2D uG;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(4.)); k /= k.x + k.y + k.z; vec3 gp = vO * ${H.toFixed(2)};
        vec3 gx = texture2D(uG, gp.zy).xyz, gy = texture2D(uG, gp.xz).xyz, gz = texture2D(uG, gp.xy).xyz, gg = gx * k.x + gy * k.y + gz * k.z;
        normal = normalize(normal + vec3(gg.xy - .5, 0.) * ${q.toFixed(2)}); diffuseColor.rgb *= .90 + .20 * gg.z;`)},R.customProgramCacheKey=()=>"fabric"+J+H+q,R}function w(R){return R.onBeforeCompile=(H)=>{H.uniforms.uG={value:_},H.vertexShader=H.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vO, vON;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vO = position; vON = normal;`),H.fragmentShader=H.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vO, vON; uniform sampler2D uG;
      vec3 weave(vec2 p) {   // xy: slope, z: height
        float a = (p.x + p.y * 1.35) * 400., b = (p.x * 1.2 - p.y) * 260., f = 1. - smoothstep(.8, 2.2, fwidth(a)), g = 1. - smoothstep(.8, 2.2, fwidth(b));
        return vec3(-cos(a) * f * vec2(.6, .8) + cos(b) * g * .35 * vec2(.77, -.64), sin(a) * f * .7 + sin(b) * g * .3); }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(6.)); k /= k.x + k.y + k.z;
        vec3 w = weave(vO.zy) * k.x + weave(vO.xz) * k.y + weave(vO.xy) * k.z, soft = texture2D(uG, vO.zy * 1.6).xyz * k.x + texture2D(uG, vO.xz * 1.6).xyz * k.y + texture2D(uG, vO.xy * 1.6).xyz * k.z;
        normal = normalize(normal + vec3(w.xy * .22 + (soft.xy - .5) * .45, 0.));
        diffuseColor.rgb *= (.90 + .20 * soft.z) * (1. + .22 * w.z);`)},R.customProgramCacheKey=()=>"twill",R}function b(R,H){if(!m[H])return;let q=new er({depthPacking:Ua});q.onBeforeCompile=(J)=>{Object.assign(J.uniforms,x),J.vertexShader=J.vertexShader.replace("#include <common>",`#include <common>
uniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${m[H]}`).replace("#include <begin_vertex>","vec3 transformed = wear(position, normal);")},q.customProgramCacheKey=()=>"shade"+H,R.customDepthMaterial=q}let T=(R,H)=>v(new Bt({name:R,vertexColors:!0,color:H?"#549c0c":"#62b410",roughness:0.92,sheen:0.3,sheenRoughness:0.5,sheenColor:"#b8f060",side:R==="hood"?xt:wi}),2.4,R==="hood"?0.5:0.75,R),E=new Vt;s.add(E);let g=t.pack?await Ap(t.pack):{model:(await new ar().loadAsync("bird.glb")).scene,fur:"fur.bin",feathers:"feathers.bin",rig:await(await fetch("rig.json")).json()},y=g.model,P=g.rig;E.add(y);let D={},C={};y.traverse((R)=>{if(R.isBone)D[R.name]=R,R.home=R.position.clone(),R.homeQ=R.quaternion.clone();if(!R.isMesh)return;R.castShadow=R.receiveShadow=!0,R.frustumCulled=!1;let H=R.material,q=H.name;C[q]=R;let J=(pe)=>(R.material=new Bt({name:q,color:H.color,vertexColors:!0,roughness:H.roughness,...pe}),R.material);if(q==="hoodie"||q==="pocket"||q==="sleeve"||q==="rib")R.material=T(q,q==="rib"),b(R,q);if(q==="shorts")w(J({color:"#45464c",roughness:0.94,sheen:0.25,sheenRoughness:0.6,sheenColor:"#8a8d98"}));if(q==="metal")J({color:"#c9ccd2",metalness:1,roughness:0.26});if(q==="thread")J({color:"#63646b",roughness:0.85});if(q==="white")v(J({color:"#f6f6f3",roughness:0.52,clearcoat:0.15}),2.2,0.1);if(q==="skin")J({color:"#0d6dbe",roughness:1});if(q==="mouth")J({color:"#5a1019",roughness:0.5,vertexColors:!1});if(q==="tongue")J({color:"#f0647a",roughness:0.45,clearcoat:0.2,vertexColors:!1});if(["eye","iris","pupil","stripe","lid"].includes(q))R.visible=!1;if(q==="lid")J({color:"#1787cf",roughness:0.7,sheen:0.25,sheenColor:"#4ab8ff"});if(q==="feather")J({color:"#1fa4f5",roughness:0.6,sheen:0.25,sheenColor:"#5cc4ff",side:xt});if(q==="beak")J({color:"#ff7a10",roughness:0.34,clearcoat:0.35,clearcoatRoughness:0.3});if(q==="eye")J({color:"#fff6e8",emissive:"#4a463e",emissiveIntensity:0.5,roughness:0.12,clearcoat:1});if(q==="frame")J({color:"#08080b",roughness:0.16,clearcoat:1,clearcoatRoughness:0.04,envMapIntensity:1.6});if(q==="lens")R.material=new Bt({name:q,color:"#0d1a22",transparent:!0,opacity:0.13,roughness:0.04,clearcoat:1,envMapIntensity:1.8,depthWrite:!1}),R.castShadow=!1});let O=0.19,U=0.12;D.root.position.y+=O;for(let R of["footL","footR"])D[R].home.y-=O;D.head.position.y+=U,D.head.home.y+=U;let N=await Op(g.fur,C.skin);if(E.add(N),n)N.geometry.instanceCount=12000,N.u.uWide.value=0.007;let W=await zp(g.feathers,N.u,n);if(E.add(W),C.feather)C.feather.visible=!1;let Q=new _u(N.u,D);E.add(Q.group,Q.brows.mesh),C.skin.material.onBeforeCompile=(R)=>{R.uniforms.uFace=N.u.uFace,R.uniforms.uPuff=N.u.uPuff,R.uniforms.uJaw=N.u.uJaw,R.vertexShader=R.vertexShader.replace("#include <common>",`#include <common>
`+Kr).replace("#include <begin_vertex>","vec3 transformed = act(position); vGape = mouth(position);").replace("#include <common>",`#include <common>
varying float vGape;`),R.fragmentShader=R.fragmentShader.replace("#include <common>",`#include <common>
varying float vGape;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .006, .011), smoothstep(.3, .7, vGape));`)},C.beak.material.onBeforeCompile=(R)=>{Object.assign(R.uniforms,Q.beak),R.vertexShader=R.vertexShader.replace("#include <common>",`#include <common>
uniform float uSmile;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  float cn = smoothstep(.05, .15, abs(position.x)) * smoothstep(.82, .62, position.z) * smoothstep(.12, .0, abs(position.y - 2.46)); transformed.y += uSmile * .045 * cn; transformed.x += sign(position.x) * max(0., uSmile) * .030 * cn;`)};let z=new fu(T("hood"));E.add(z.mesh);let ie=[1,-1].map((R)=>new pu(R,P.front,new Bt({color:"#4f940b",roughness:0.9}),new Bt({color:"#f4f4f1",roughness:0.4})));ie.forEach((R)=>{E.add(R.group),R.bulge=(H,q)=>{let J=0;for(let pe=0;pe<2;pe++){let Ge=x.uPA.value[pe],de=x.uPB.value[pe],Te=de.x-Ge.x,tt=de.y-Ge.y,Tt=Wt.clamp(((H-Ge.x)*Te+(q-Ge.y)*tt)/(Te*Te+tt*tt+0.00001),0,1),ft=Math.max(0,Math.hypot(H-Ge.x-Te*Tt,(q-Ge.y-tt*Tt)*0.85)-0.085);J+=(Math.max(0,Ge.z+(de.z-Ge.z)*Tt+0.135-R.flat(H,q))*Math.exp(-ft*ft/0.03)*x.uIn.value[pe])**3}return(R.side>0?0.034*ce(1.7,1.8,q):0)+Math.cbrt(J)*Math.sin(1.5708*Wt.clamp((0.212-Math.abs(q-1.465))/0.1,0,1))}});let Y=[new Wl(D,"L","pocket"),new Wl(D,"R","pocket")];Y.forEach((R)=>R.lift=O);let ne=(R)=>new I(...R),Pe=([R,H,q,J,pe],Ge,de,Te,tt)=>{let Tt=[0,0.34,0.67,1].map((ft)=>R.map((Gt,sn)=>Gt+(H[sn]-Gt)*ft+J[sn]*4*ft*(1-ft)));return{plume:new mu(null,Tt,de,Te),where:Ge,face:ne(pe).normalize(),wide:q,blunt:0.42,seed:Math.random(),lean:Math.sign(H[0]-R[0])||1,base:tt[0],tip:tt[1],pts:Tt.map(ne),nrm:ne(pe)}},Ce=["#0f9cf2","#35c4ff"],ee=["#0a83e4","#1badfb"],le=[0.05,0.02,0.01],De=[0.046,0.022,0.013],Oe=[[[0,3.36,-0.01],[0.05,4.06,-0.1],0.078,[0.05,0.02,-0.03],[0.1,0.1,1]],[[-0.04,3.37,0],[-0.17,4,-0.06],0.082,[-0.04,0.06,0],[0,0.1,1]],[[-0.08,3.35,0.02],[-0.37,3.82,-0.02],0.074,[-0.03,0.07,0],[0.1,0.2,1]],[[-0.1,3.32,0.03],[-0.47,3.52,0.02],0.058,[0,0.06,0],[0.1,0.4,1]],[[0.04,3.35,-0.05],[0.16,3.78,-0.2],0.062,[0.04,0.04,-0.02],[0.1,0.1,1]]].map((R)=>Object.assign(Pe(R,"head",le,1.5,Ce),{blunt:0.34})),ke=[[-1.3,1.62,-0.96,0.12],[-1.44,1.38,-0.92,0.13],[-1.42,1.12,-0.9,0.13],[-1.24,0.9,-0.92,0.12],[-1,1.74,-1.14,0.115],[-1.02,1.3,-1.26,0.125],[-0.94,1,-1.18,0.115]].map(([R,H,q,J],pe)=>Pe([[-0.36+0.02*pe,1.03+0.01*pe,-0.58],[R,H,q],J,[-0.03,0.08,-0.03],[-0.5,0.8,0.35]],"spine",De,1.4,ee)).concat([[-0.86,1.38,-0.92],[-0.9,1.16,-0.88],[-0.72,1.28,-1.02]].map(([R,H,q],J)=>Pe([[-0.4,1.05,-0.57+0.02*J],[R,H,q],0.095,[0,0.07,0],[-0.5,0.8,0.4]],"spine",le,1,Ce))),Ue=Y.map((R,H)=>{let q=[];for(let J=0;J<8;J++){let pe=J/7;q.push({u:pe,len:0.74-0.34*pe**1.6-0.06*(J===0),wide:0.082,off:J%2?0.006:-0.002,from:0.16-0.26*pe,side:-0.045+0.13*pe,col:ee})}for(let J of[1,-1])for(let pe=0;pe<7;pe++){let Ge=pe/6;q.push({u:Ge,len:0.36-0.11*Ge,wide:0.068,off:J*(0.04+0.004*(pe%2)),from:0.1-0.22*Ge,side:-0.045+0.11*Ge,col:Ce})}return{arm:R,open:0,vel:0,fan:q.map((J)=>Object.assign(Pe([[0,0,0],[0,-J.len,0],J.wide,[0,0,0],[0,0,1]],"hand"+H,[0.16,0.085,0.055],1.1,J.col),{f:J,blunt:0.6}))}}),pt=new lo([...Oe,...ke,...Ue.flatMap((R)=>R.fan)]);E.add(pt.mesh);let et=pt.list.map((R)=>[R.plume,R]),Ze=[new Ae,new Ae],Dt=new I(1,1,1),ht=new I,kt=new I,$t=new I;function on(R){Ue.forEach((H,q)=>{let J=H.arm,pe=oe==="hoodUp"||oe==="hoodDown",Ge=oe==="clap",de=(1-J.tuck)*(pe?0.22:Ge?0.55:!oe&&We[jt]?.arms?We[jt].arms[2]:1);H.vel+=((de-H.open)*120-H.vel*14)*R,H.open=Wt.clamp(H.open+H.vel*R,0,1.15);let Te=H.open;D[q?"haR":"haL"].matrixWorld.decompose(ht,K,kt),Ze[q].compose(ht,K,Dt);let{d0:Tt,p0:ft}=J,Gt=$t.crossVectors(Tt,ft).multiplyScalar(J.k);for(let sn of H.fan){let Yn=sn.f,gt=(-0.26+1.42*Yn.u)*Te*(Yn.off>0.03||Yn.off<-0.03?0.92:1)+0.05*(1-Te),nt=Yn.len*(0.24+0.76*Math.min(1,Te*1.15)),cr=sn.plume.rest,Fn=Math.cos(gt),ha=Math.sin(gt);for(let xn=0;xn<4;xn++){let xi=[0,0.34,0.67,1][xn],hr=0.1*nt*xi*xi*Te;cr[xn].copy(Tt).multiplyScalar(Yn.from*(0.5+0.5*Te)+0.06+nt*xi*Fn-hr*ha).addScaledVector(Gt,Yn.side*(0.4+0.6*Te)+nt*xi*ha+hr*Fn).addScaledVector(ft,Yn.off+0.07*nt*xi*xi)}sn.plume.measure(),sn.face.copy(ft),sn.grow=0.55+0.45*Math.min(1,Te)}for(let[sn,[Yn]]of J.f.entries())Yn.scale.setScalar(1-(sn===3?0.85:0.62)*ce(0.15,0.8,Te))})}function Un(){let R=ce(0.35,0.9,z.s),H=B(-Q.now.crest)*(1-R),q=B(Q.now.crest)*(1-ce(0.2,0.6,z.s));et.forEach(([J,pe])=>{let Ge=pe.where==="head"?k:pe.where==="spine"?X:Ze[+pe.where[4]];if(J.p.forEach((de,Te)=>pe.pts[Te].copy(de.p)),pe.nrm.copy(pe.face).transformDirection(Ge),pe.where==="head"&&R)pe.pts.forEach((de,Te)=>de.lerp(ht.copy(J.rest[0]).add(kt.set(J.rest[3].x*0.18*Te,-0.02-0.035*Te*Te,-0.13*Te)).applyMatrix4(Ge),R));if(pe.where==="head"&&H>0.01){let de=Math.hypot(J.rest[3].x*3,0.5),Te=J.rest[3].x*3/de,tt=0.5/de;pe.pts.forEach((Tt,ft)=>{if(!ft)return;let Gt=[0,0.07,0.24,0.37][ft],sn=[0,0.19,0.21,0.05][ft];Tt.lerp(ht.copy(J.rest[0]).add(kt.set(Te*Gt,sn,tt*Gt)).applyMatrix4(Ge),H*0.92)}),pe.nrm.lerp(ht.set(Te*0.5,1,tt*0.5).normalize().transformDirection(Ge),H).normalize()}if(pe.where==="head"&&q>0.01)pe.pts.forEach((de,Te)=>de.add(ht.set((J.rest[Te].x+0.06)*0.35,0.05*Te/3,0.05*Te/3).multiplyScalar(q).transformDirection(Ge).multiplyScalar(q*Math.hypot((J.rest[Te].x+0.06)*0.35,0.07*Te/3))))}),pt.draw(Ee),Q.draw(k,Ee)}class Nt{constructor(R,H,q){Object.assign(this,{k:R,c:H,max:q,x:null,v:new I,out:new I})}step(R,H){if(!this.x)this.x=R.clone();let q=Math.max(1,Math.ceil(H/0.008)),J=H/q;for(let pe=0;pe<q;pe++)this.v.addScaledVector(this.out.copy(R).sub(this.x),this.k*J).multiplyScalar(Math.exp(-this.c*J)),this.x.addScaledVector(this.v,J);return this.out.copy(this.x).sub(R).clampLength(0,this.max)}}let nn=new Nt(300,20,0.12),dn=new Nt(280,18,0.6),fn=Y.map(()=>new Nt(260,20,0.06)),Mn=new Nt(240,19,0.2),B=(R)=>Math.min(1,Math.max(0,R)),jt="cool",Mt="cool",Yt=0,se=(R,H,q=0)=>Math.sin(R*H+q),yt=(R,H,q,J)=>({...R,w:[R.w[0]+H,R.w[1]+q,R.w[2]+J]}),We={proud:{arms:[()=>Xe.hips,()=>Xe.hips,0.18],move:(R)=>({pitch:-0.055,hx:-0.11,hz:0.08,lean:-0.037,sq:0.015})},oops:{arms:[()=>Xe.belly,()=>Xe.cheeks,0.19],move:(R)=>({hx:0.11,hz:-0.16,lean:0.05,sq:-0.044,pitch:0.056+0.05*Math.exp(-R*3)*se(R,12)})},wry:{arms:[1,-1].map((R)=>(H)=>({...Xe.dance,w:[1.19,1.72+0.17*R+0.15*Math.exp(-((H-0.78)**2)/0.09),0.57],d:[0.72,0.34,0.54],p:[-0.18,1,-0.04],c:0.09})).concat(0.68),move:(R)=>({hz:0.15,hx:-0.04,lean:0.036,sq:0.017*se(R,4)})},happy:{arms:[(R)=>yt(Xe.cheer,0.05*se(R,9),0.1*Math.abs(se(R,6)),0),(R)=>yt(Xe.cheer,0.05*se(R,9),0.1*Math.abs(se(R,6)),0),1],move:(R)=>({sq:0.035*Math.abs(se(R,6))-0.02,y:0.06*Math.max(0,se(R,12,-1.57))*ce(3,2.2,R%5),hz:0.09*se(R,3),hx:-0.05,lean:0.03*se(R,3)})},laugh:{arms:[(R)=>yt(Xe.belly,0,0.012*se(R,15),0),(R)=>yt(Xe.belly,0.02,-0.1+0.012*se(R,15),0.02),0.12],move:(R)=>{let H=0.55+0.45*se(R,1.7);return{sq:0.013*se(R,15)*H,pitch:-0.05+0.1*se(R,1.7),hx:-0.1+0.16*se(R,1.7)+0.03*se(R,15)*H,hz:0.06*se(R,2.3)}},face:(R)=>({jaw:0.62+0.2*se(R,15)})},wow:{arms:[()=>Xe.cheeks,()=>Xe.cheeks,0.35],move:(R)=>({y:R<0.42?0.7*(R/0.42)*(1-R/0.42):0,sq:-0.07*Math.exp(-Math.max(0,R-0.42)*7)*ce(0.4,0.46,R),pitch:-0.07,hx:-0.06,hz:0.02*se(R,2)}),face:(R)=>({jaw:0.6+0.04*se(R,2.5)})},think:{arms:[()=>Xe.across,(R)=>yt(Xe.chin,0,0.02*se(R,4),0),0.04],move:(R)=>({hz:-0.13+0.03*se(R,0.9),hx:-0.05,lean:0.02,fr:0.05*Math.max(0,se(R,7))*ce(-0.2,0.3,se(R,0.8))})},sad:{arms:[()=>Xe.droop,()=>Xe.droop,0.3],move:(R)=>{let H=Math.max(0,se(R,1.4))**3;return{sq:-0.045+0.035*H,pitch:0.06-0.04*H,hx:0.24-0.1*H,hz:0.05*se(R,0.7),lean:0.02*se(R,0.5)}}},angry:{arms:[()=>Xe.hips,()=>Xe.hips,0.1],move:(R)=>({pitch:0.07,hx:0.1,hz:0.008*se(R,41),sq:0.015+0.008*se(R,9),fl:0.07*Math.max(0,se(R,8.5)),lean:-0.02})},wink:{move:(R)=>({hz:0.15*ce(0,0.25,R),hx:0.02,lean:-0.04*ce(0,0.25,R),sq:0.03*Math.exp(-R*5)*se(R,18)}),face:(R)=>R%3.4<1.5?{}:{R:{up:0.58,low:-0.28,raise:0.6,cheek:0.6}}},sleepy:{move:(R)=>{let H=R%5,q=ce(0.3,3.6,H)*ce(4.05,3.85,H);return{hx:0.05+0.36*q,hz:0.12*q,pitch:0.05*q,sq:-0.02*q+0.02*se(R,1.6)}},face:(R)=>{let H=R%5,q=ce(3.8,3.95,H)*ce(5,4.4,H);return{up:-0.1-0.26*ce(0.3,2.2,H)+0.95*q,low:-0.44-0.1*q,raise:-0.1+0.9*q}}}},Ye={dance:"grin",clap:"happy",wave:"grin",jump:"wow",spin:"grin"};function pn(R){jt=kl[R]?R:"cool",Yt=Pn,Q.blinkAt=Pn+(R==="wow"?3:1.6),Q.next=0,oe=null,ve()}let A=new I(0,2.86,0.5),M={you:[0,0],at:[0,0],close:!1},G=new _e,ae=-9;function te(R,H){H.applyMatrix4(Ee).sub(A),H.applyAxisAngle(new I(0,1,0),0),R[0]=Math.atan2(H.x,H.z),R[1]=Math.atan2(H.y,Math.hypot(H.x,H.z))}let oe=null,me=0,Z=0,j=!1,he=!1,Ie=new I,L=new I,K=new Ft,re=new Ft,ue=new jn,Me=(R)=>{if(oe==="hoodUp")he=!0;if(oe==="hoodDown")he=!1;if(R==="hands")j=!j,oe=null;else oe=R==="hood"?he?"hoodDown":"hoodUp":R,me=Pn;ve()},ve=()=>t.changed?.({mood:jt,action:oe,out:j,up:oe==="hoodUp"||he&&oe!=="hoodDown"}),Se=[{name:"Ours",parts:["white","lace","sole"].map((R)=>C[R]).filter(Boolean)}],fe=0;Se[0].floor=la(Se[0]);let je={part_blade_blinn31SG:"#1f8fe6",part_blinn7SG:"#1f8fe6",part_blinn1SG:"#f4f4f1",part_blinn6SG:"#d5dbe2"},Fe={upper:"#f7f7f4",straps:"#2aa9f5",laces:"#ffffff",sole:"#f1f1ee"},ye=Object.fromEntries(Object.entries(Fe).map(([R,H])=>[R,{value:new Re(H)}]));function it(R){let H=new Bt({map:R,vertexColors:!0,roughness:0.62,clearcoat:0.12,clearcoatRoughness:0.5,side:xt});return R.anisotropy=8,R.colorSpace=Ji,H.onBeforeCompile=(q)=>{Object.assign(q.uniforms,{dU:ye.upper,dS:ye.straps,dL:ye.laces,dO:ye.sole}),q.vertexShader=q.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vQ;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vQ = position;`),q.fragmentShader=q.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vQ; uniform vec3 dU, dS, dL, dO;`).replace("#include <map_fragment>","").replace("#include <color_fragment>",`
      vec3 k = smoothstep(.35, .65, vColor.rgb); vec3 part = mix(mix(mix(dU, dO, k.r), dL, k.b), dS, k.g); float d = texture2D(map, vMapUv).r / .8;
      float r = (vQ.y * 1.2 + vQ.z) * 260., rib = sin(r) * (1. - smoothstep(1., 2.6, fwidth(r)));   // woven ribs on the straps
      diffuseColor.rgb = part * mix(1., d, .85) * (1. + k.g * .13 * rib);`)},H}async function Zt(R,H){let q=await new ar().loadAsync(H),J=C.hoodie.skeleton,pe=[],Ge=[];q.scene.updateMatrixWorld(!0),q.scene.traverse((de)=>{if(de.isMesh)Ge.push(de)});for(let de of Ge){let Te=de;while(Te&&!/^shoe[LR]/.test(Te.name))Te=Te.parent;let tt=Te.name.startsWith("shoeL")?"footL":"footR",Tt=J.boneInverses[J.bones.findIndex((Gt)=>Gt.name===tt)],ft=de.material.map;de.material=de.material.name==="clean"?it(ft):new Bt({map:ft,vertexColors:!!de.geometry.attributes.color,color:ft?"#ffffff":je[de.material.name]||"#fafaf7",roughness:ft?0.7:0.5,clearcoat:ft?0:0.15,side:xt}),de.castShadow=de.receiveShadow=!0,de.frustumCulled=!1,new Ae().multiplyMatrices(Tt,de.matrixWorld).decompose(de.position,de.quaternion,de.scale),D[tt].add(de),pe.push(de)}return{name:R,parts:pe}}function Rn(R){fe=R,Se[R].floor??=la(Se[R]),Se.forEach((H,q)=>H.parts.forEach((J)=>J.visible=q===R))}async function ra(R,H){Se.push(await Zt(R,H)),Rn(Se.length-1)}function Zl(R,H){Fe[R]=H,ye[R].value.set(H);let q={upper:"white",laces:"lace",sole:"sole"}[R];if(q)C[q].material.color.set(H)}let Ps=[{name:"Ours",parts:[C.frame,C.lens]}],uo=0,_i={shield:"Shield",angular:"Angular",slim:"Slim",browline:"Browline",square:"Square",hexgold:"Hexagon gold",hexsteel:"Hexagon steel",keyhole:"Keyhole",cateye:"Cat-eye",flattop:"Flat top",roundwire:"Round wire",roundblack:"Round black"},lr={Lente:["#ff5a3c","#3a0d08"],Lente2:["#5be04a","#0c3a10"],LenteGafas:["#2a2f36","#8b929a"]};function fo(R,[H,q]){let J=R.geometry,pe=J.attributes.position,Ge=new Float32Array(pe.count*3),de=new Re(H),Te=new Re(q),tt=new Re;J.computeBoundingBox();let{min:Tt,max:ft}=J.boundingBox;for(let Gt=0;Gt<pe.count;Gt++)tt.lerpColors(Te,de,(pe.getY(Gt)-Tt.y)/(ft.y-Tt.y)).toArray(Ge,Gt*3);return J.setAttribute("color",new _t(Ge,3)),new Bt({vertexColors:!0,transparent:!0,opacity:0.72,roughness:0.05,clearcoat:1,envMapIntensity:1.6,depthWrite:!1,side:xt})}async function po(R){let H=await new ar().loadAsync(R),q=C.hoodie.skeleton,J=q.boneInverses[q.bones.findIndex((de)=>de.name==="head")],pe=[],Ge={};H.scene.updateMatrixWorld(!0),H.scene.traverse((de)=>{if(de.isMesh)pe.push(de)});for(let de of pe){let Te=de;while(Te&&!Te.name.startsWith("glasses_"))Te=Te.parent;let tt=Te.name.slice(8),Tt=de.material,ft=Ge[tt]||=[];if(new Ae().multiplyMatrices(J,de.matrixWorld).decompose(de.position,de.quaternion,de.scale),lr[Tt.name])de.material=fo(de,lr[Tt.name]);else if(Tt.map){let Gt=de.clone();Gt.material=Tt.clone(),Object.assign(Gt.material,{transparent:!1,alphaTest:0.9,depthWrite:!0,side:xt}),Gt.castShadow=!0,D.head.add(Gt),ft.push(Gt),Object.assign(Tt,{transparent:!0,depthWrite:!1,side:xt,envMapIntensity:1.5})}else de.material=new Bt({color:Tt.name==="MarcoGafas"?"#d9a27c":"#08080b",metalness:Tt.name==="MarcoGafas"?0.7:0,roughness:0.2,clearcoat:1}),de.castShadow=!0;D.head.add(de),ft.push(de)}for(let de in _i)if(Ge[de])Ps.push({name:_i[de],parts:Ge[de]})}function Ls(R){uo=R,Ps.forEach((H,q)=>H.parts.forEach((J)=>J.visible=q===R))}let aa=(R,H,q,J)=>D[R].quaternion.copy(D[R].homeQ).multiply(K.setFromEuler(ue.set(H,q,J))),Pn=0,Fi=-9,mo=!1,Ds=!1,$n=0,go=0,oa=0,_o=0;function la(R){let H=[],q=new I;for(let J of R.parts){let pe=J.geometry.attributes.position;J.updateMatrix();for(let Ge=0;Ge<pe.count;Ge++){if(q.fromBufferAttribute(pe,Ge),!J.isSkinnedMesh)q.applyMatrix4(J.matrix),q.y+=0.42;if(q.y<0.21)H.push([q.y,q.z])}}return Im(H.length?H:[[0,-0.36],[0.035,0.68]])}let S=2.02;function F(R){z.rim(S*R,X,k,Ie).applyMatrix4(Ee),Ie.x*=R;let H=z.s,q=[-0.42+0.3*H,0.8-0.22*H,-0.25+0.85*H],J=Math.hypot(...q),pe=0.3+0.1*H;return{w:[Ie.x-q[0]/J*pe+0.05+0.07*H,Ie.y-O-q[1]/J*pe,Ie.z-q[2]/J*pe],d:q,p:[-1,-0.15,-0.25*(1-H)],e:[1,-0.15+0.2*H,0.25-0.5*H],c:0.5,s:0.06,t:0.6}}let X=new Ae,k=new Ae,V=new Ae,xe=new Ae().makeTranslation(0,O,0),Ee=new Ae,ge={},be=new Ae,He=()=>{X.multiplyMatrices(D.spine.matrixWorld,ge.spine),k.multiplyMatrices(D.head.matrixWorld,ge.head),V.copy(E.matrixWorld).multiply(xe),Ee.copy(E.matrixWorld).invert()};for(let R of["spine","head"]){let H=C.hoodie.skeleton;ge[R]=H.boneInverses[H.bones.findIndex((q)=>q.name===R)]}function qe(R,H){let q=0,J=Math.sin(R*1.9)*0.008,pe=Math.sin(R*0.8)*0.012,Ge=0,de=Math.sin(R*0.55)*0.1,Te=Math.sin(R*0.9)*0.015,tt=Math.sin(R*0.7)*0.02,Tt=0,ft=0,Gt=0,sn=0,Yn=0;if(Z=0,oe&&R-me>rs[oe]){if(oe==="hoodUp")he=!0;if(oe==="hoodDown")he=!1;oe=null,ve()}let gt=oe,nt=R-me,cr=Ds&&(!gt||gt==="wave"||gt==="jump");if($n+=(+cr-$n)*(1-Math.exp(-H*7)),$n<0.001)$n=0;if(gt==="spin")$n=0;if(oa=$n*0.74,$n)go+=H/Rm;let Fn=Pm(go),ha=gt==="jump"?ce(0.05,0.26,nt)*ce(1.2,0.95,nt):0,xn=$n*(1-ha),xi=null,hr=0,Bi=!gt&&!cr&&We[jt],ua=R-Yt,zu=j||cr||!!(Bi&&Bi.arms);if(zu!==mo)mo=zu,Fi=R;let ur=j?Xe.hang:Xe.pocket,ku=R-Fi<0.4?Xe.exit:ur,ai=ku,yi=ku,zi=1,Kl=he?1:0;if(gt){let St=ce(0,0.3,nt)*ce(rs[gt],rs[gt]-0.4,nt),gn=(Ve)=>[[0.3,j?Ve:Xe.exit],[rs[gt]-(j?0.3:0.74),Ve],[rs[gt]-0.38,j?ur:Xe.exit],[99,ur]];if(gt==="dance"){let Ve=Dm(nt);pe+=Ve.lean,Tt=Ve.sway,ft=Ve.twist,J-=Ve.crouch,tt+=Ve.tilt,Te+=Ve.nod,de+=Ve.yaw,xi=Ve.feet,ai=is(gn(Ve.left),nt),yi=is(gn(Ve.right),nt),zi=1.76}if(gt==="jump"){let Ve=(nt-0.26)/0.6,Us=nt-0.86;if(Ve<0)J-=0.095*Math.sin(nt/0.26*Math.PI/2);else if(Ve<1)q=2.64*Ve*(1-Ve),J-=0.095*ce(0.16,0,Ve),Yn=0.45*Math.sin(Ve*Math.PI);else J-=0.1*Math.sin(Math.min(1,Us/0.08)*Math.PI/2)*Math.exp(-Math.max(0,Us-0.08)*7.5);Ge+=0.9*Math.max(0,-J-0.01);let en=ce(0.14,0.44,nt)*ce(1.09,0.79,nt),vi={...Xe.up,w:[1.34,2.26,0.22],d:[0.65,0.81,0.1]},ki=j||Ds?Xe.hang:Xe.exit;ai=yi=ss(nt>1.12?ur:ki,vi,en),zi=1.55,tt+=0.09*en,Te-=0.12*en}if(gt==="spin"){let Ve=Nm(nt);Z=Ve.yaw,de+=Ve.head,ft=Ve.twist,pe+=Ve.lean,tt+=Ve.tilt,J-=Ve.crouch,xi=Ve.feet,ai=is(gn(Ve.left),nt),yi=is(gn(Ve.right),nt),zi=1.54}if(gt==="wave"){let Ve=Math.sin(nt*13)*ce(0.45,0.7,nt);ai=is(gn({...Xe.up,w:[1.2+0.07*Ve,2.42,0.42],d:[0.12+0.55*Ve,1,0.08],c:0.04+0.06*Ve}),nt),tt+=St*0.1,de+=St*0.12,pe-=St*0.05,zi=1.15}if(gt==="clap"){let Ve=Lm(nt);ai=is(gn(Ve.left),nt),yi=is(gn(Ve.right),nt),zi=nt>0.46&&nt<2.42?3.55:1.5,Te+=St*(0.045+0.054*Ve.impact),J-=St*0.031*Ve.impact,tt+=Ve.tilt*St,Ge+=St*0.025*Ve.impact}if(gt==="hoodUp"||gt==="hoodDown"){let Ve=gt==="hoodUp",en=Ve?1.95:1.65;Kl=Ve?ce(0.95,en,nt):1-ce(0.95,en,nt);let vi=($m)=>is([[0.28,j?Xe.reach:Xe.exit],[0.5,Xe.reach],[en+(Ve?0.28:0.08),F($m)],[rs[gt]-(j?0.45:0.74),Xe.reach],[rs[gt]-0.38,j?ur:Xe.exit],[99,ur]],nt);ai=vi(1),yi=vi(-1),zi=nt>0.5&&nt<en+0.3?1.9:1.15;let ki=ce(0.5,0.95,nt)*ce(en+0.3,en,nt);Te+=ki*(Ve?0.2:0.1)-(Ve?0.12*ce(en-0.1,en+0.1,nt)*ce(en+0.5,en+0.2,nt):0),J-=ki*0.02;let qm=Ve?ce(en,en+0.1,nt)*ce(en+0.3,en+0.16,nt):0;J-=qm*0.035,de*=1-ki,tt*=1-ki}}if(Bi){let St=Bi.move?.(ua)??{},gn=ce(0,0.3,ua);if(q+=St.y??0,J+=(St.sq??0)*gn,Ge+=(St.pitch??0)*gn,pe+=(St.lean??0)*gn,Te+=(St.hx??0)*gn,de*=1-0.6*gn,tt+=(St.hz??0)*gn,Gt+=St.fl??0,sn+=St.fr??0,Bi.arms&&R-Fi>=0.4)ai=Bi.arms[0](ua),yi=Bi.arms[1](ua)}if(xn)hr=xn*Fn.bob,Tt+=xn*Fn.sway,pe+=xn*Fn.lean,ft+=xn*Fn.twist,Ge+=xn*0.052,Te+=xn*(Fn.nod-0.036),de+=xn*(Fn.yaw-0.16),tt+=xn*Fn.tilt;if(cr&&gt!=="jump"){let St=j?1:ce(0.2,0.44,R-_o);if(!gt)ai=ss(Xe.exit,Fn.left,St);yi=ss(Xe.exit,Fn.right,St),zi=1.94}if(te(M.you,Ie.copy(r.position)),M.close=R-ae<2.5&&gt!=="spin",M.close)te(M.at,Ie.set(Qt.x,Qt.y,0.5).unproject(r).sub(r.position).normalize().multiplyScalar(r.position.distanceTo(a.target)*0.62).add(r.position));de+=Q.turned.x*(gt?0.15:0.42),Te-=Q.turned.y*(gt?0.1:0.32),G.set(de+ft*0.5,-Te-Ge);let Hu=gt==="spin"?nt>1.08&&nt<1.71?"wink":"grin":jt==="cool"||jt==="neutral"?Ye[gt]??jt:jt;Q.step(R,H,Hu,!gt&&Bi?.face?Bi.face(ua):null,M,G),Mt=Hu,Y.forEach((St)=>St.stop=gt==="clap"?Cm:null),z.s=Kl,N.u.uHood.value=ce(0.2,0.8,Kl);let Gu=Math.min(0.1,Math.max(0,-J-0.008)*1.1);J=Wt.clamp(J,-0.01,0.014),E.position.y=q-Gu+hr,E.rotation.y=Z+oa,D.spine.position.copy(D.spine.home),D.spine.position.x+=Tt,D.spine.scale.set(1-J*0.5,1+J,1-J*0.5),aa("spine",Ge,ft,-pe),D.head.scale.set(1/(1-J*0.5),1/(1+J),1/(1-J*0.5)),aa("head",Te,de-ft*0.5,tt+pe*0.5);for(let[St,gn]of["footL","footR"].entries()){let Ve=D[gn],Us=Fn.feet[St],en=St?sn:Gt,vi=xi?.[St],ki=en*0.86+Yn+Us.r*xn+(vi?.r??0);Ve.position.copy(Ve.home),Ve.position.x+=vi?.x??0,Ve.position.z+=Us.z*xn+ha*$n*(St?-0.24:0.26)+(vi?.z??0),Ve.position.y+=Gu-hr+en+Us.y*xn+(vi?.y??0)+Se[fe].floor(ki),Ve.quaternion.copy(Ve.homeQ).multiply(K.setFromEuler(ue.set(ki,vi?.yaw??0,0,"YXZ")))}L.set(Te,de+Z+oa,tt-pe),E.updateMatrixWorld(!0),He();let Jl=Math.max(1,Math.ceil(H/As));for(let St=0;St<Jl;St++)Y[0].go(ai,H/Jl,ai===Xe.pocket||ai===Xe.exit?1.5:zi),Y[1].go(yi,H/Jl,yi===Xe.pocket||yi===Xe.exit?1.5:zi);Y.forEach((St,gn)=>St.solve(E,be.multiplyMatrices(Ee,X),d.drift[gn]))}let ut=(R)=>R.applyQuaternion(re),Le=(R,H)=>D[R].getWorldPosition(H),Je=0,Lt=new Ae,Ct=[0,0],vt=new I;function mn(R){if(E.updateMatrixWorld(!0),He(),E.getWorldQuaternion(re).invert(),Math.abs(L.y-(dn.lastYaw??L.y))>2){for(let q of[nn,dn,Mn,...fn])q.x=null,q.v.set(0,0,0);for(let q of[d,z,...ie,...et.map(([J])=>J)])q.fresh=!0;Je=As}dn.lastYaw=L.y,N.u.uLin.value.copy(ut(nn.step(Le("head",Ie),R))).multiplyScalar(1.5),N.u.uAng.value.copy(dn.step(L,R)).multiplyScalar(0.42),Y.forEach((q,J)=>{Ct[J]=x.uRaise.value[J]=ce(1.5,2.5,q.now.w[1]),x.uBend.value[J]=q.bend,Le(J?"elR":"elL",Ie);let pe=fn[J].step(Ie,R);for(let[Ge,de,Te]of[["sh",x.uSagU,0.055],["el",x.uSagF,0.075]])D[Ge+(J?"R":"L")].getWorldQuaternion(K).invert(),vt.set(0,-Te,0).addScaledVector(pe,0.9).applyQuaternion(K),vt.addScaledVector(q.d0,-vt.dot(q.d0)),de.value[J].copy(vt).clampLength(0,0.095)}),Lt.copy(X).invert(),Y.forEach((q,J)=>{let pe=J?"R":"L",Ge=x.uPA.value[J],de=x.uPB.value[J];Le("ha"+pe,Ge),Le(`f${pe}1b`,de),Le(`f${pe}1a`,Ie),Ge.lerp(de,0.35),de.addScaledVector(Ie.sub(de),-0.65),Ge.applyMatrix4(Lt),de.applyMatrix4(Lt),x.uIn.value[J]=q.tuck,N.u.uTuck.value.setComponent(J,q.tuck)}),Le("spine",Ie),Mn.step(Ie,R),x.uFlop.value=Wt.clamp(Math.abs(Mn.out.y)*0.35+Math.max(0,Mn.out.z)*0.5,0,0.06),on(R),d.aim(X,V,Ct),z.aim(X,k),Lt.copy(X).invert(),Je=Math.min(Je+R,As*6);let H=Math.sin(Pn*1.3)*0.00002;while(Je>=As)Je-=As,d.step((q)=>0.6*(1-q)**2+0.075+0.06*(q>0.95),H),z.step((q)=>0.5*(1-q)**2+(oe==="hoodUp"||oe==="hoodDown"?0.16:0.075),H),ie.forEach((q)=>q.step(X,Lt,H)),et.forEach(([q,J])=>q.step(J.where==="head"?k:J.where==="spine"?X:Ze[+J.where[4]],Pn,J.f?0.5:1.6));d.share(X),z.draw(X,k,Ee),ie.forEach((q)=>q.draw(Ee)),Un()}let Ne=new Cl,Qt=new _e(9,9),at=new I,si=new I,Kt=0,ls=!1,ri=t.eyes??e;ri.addEventListener("pointermove",(R)=>{let H=e.getBoundingClientRect();if(!H.width||!H.height)return;Qt.set((R.clientX-H.left)/H.width*2-1,1-(R.clientY-H.top)/H.height*2),ls=!0,ae=Pn}),ri.addEventListener("pointerleave",()=>{Kt=0,Qt.set(9,9)});function Oi(R){if(ls){ls=!1,Ne.setFromCamera(Qt,r);let q=Ne.intersectObject(Jt?.surface??C.skin,!1)[0];if(q){if(E.worldToLocal(at.copy(q.point)),!Kt)si.copy(at);N.u.uDrag.value.lerp(Ie.copy(at).sub(si).multiplyScalar(2.5).clampLength(0,0.16),0.5),si.copy(at),Kt=1}else Kt=0}let H=N.u.uTouch.value;H.x=at.x,H.y=at.y,H.z=at.z,H.w+=(Kt-H.w)*Math.min(1,R*9),N.u.uDrag.value.multiplyScalar(Math.exp(-R*3))}function dt(){let{clientWidth:R,clientHeight:H}=e;if(e.dataset.s===R+"x"+H)return;if(!R||!H)return;if(e.dataset.s=R+"x"+H,t.frame){let q=t.frame(R,H,e.dataset.whole);r.position.set(...q.from),a.target.set(0,q.look,0)}i.setSize(R,H,!1),r.aspect=R/H,r.fov=R/H<0.62?14.879999999999999/(R/H):24,r.updateProjectionMatrix()}let Jt=await t.variant?.({root:E,meshes:C,face:Q,coat:N,plumage:W,hood:z,strings:ie,quills:pt,crest:Oe,looks:Ps,see:Ls,camera:r,phone:n});function Ln(R){Pn+=R,qe(Pn,R),mn(R),Jt?.update(R,Mt,oe,Pn-Yt,M.close),Oi(R),a.update(),N.updateMatrixWorld(),N.sync(r,Pn),N.u.uKey.value.copy(o.position).sub(o.target.position).normalize().transformDirection(r.matrixWorldInverse)}let Et=0,Ht=0,Sn=0,Ns=0,ca=0;function Bu(R){if(ca=requestAnimationFrame(Bu),!e.clientWidth||!e.clientHeight){Et=Sn=R,Ht=0;return}if(dt(),Ln(Wt.clamp((R-Et)/1000,0,0.05)),Et=R,i.render(s,r),++Ht&&R-Sn>1000){let H=Math.round(Ht*1000/(R-Sn));if(t.fps?.(H,N.geometry.instanceCount),Ht=0,Sn=R,t.clear&&(Ns=H<42?Ns+1:0)===2)if(Ns=0,i.getPixelRatio()>1)i.setPixelRatio(Math.max(1,i.getPixelRatio()-0.5)),e.dataset.s="";else N.geometry.instanceCount=Math.min(N.geometry.instanceCount,6000)}}return{canvas:e,variant:Jt,start:()=>{if(!ca)Et=Sn=performance.now(),Ht=Ns=0,ca=requestAnimationFrame(Bu)},stop:()=>{cancelAnimationFrame(ca),ca=0},feel:pn,play:Me,walk(R){if(R&&!Ds)_o=Pn;Ds=R},wear:Rn,pairs:Se,addShoes:ra,dyeShoe:Zl,paintJob:Fe,see:Ls,looks:Ps,addGlasses:po,meshes:C,face:Q,hood:z,arms:Y,camera:r,orbit:a,renderer:i,scene:s,coat:N,size:dt,run(R){dt();for(let H=0;H<R*60;H++)Ln(0.016666666666666666);i.render(s,r)},view(R,H,q,J,pe){a.minDistance=0.5,r.position.set(R,H,q),a.target.set(0,J,0),a.update()}}}var Ov=[{id:"dash",name:"Dash",about:"Quick off the mark"},{id:"zip",name:"Zip",about:"Cool under pressure"}],ta=[null,["Cherry","#e8432f"],["Tangerine","#ff8a1f"],["Sunny","#ffd23f"],["Lime","#8fd11f"],["Forest","#2f8f4a"],["Teal","#12a39a"],["Sky","#2ea7f2"],["Navy","#1f3b73"],["Grape","#7a3be8"],["Pink","#ff5e99"],["Cream","#f3ead8"],["Charcoal","#2b2b33"]],Bv=["hoodie","shorts","shoes"];var Um={head:32,eyes:16,back:32,title:128},Fm=["head","eyes","back","title"],as={head:[null,{id:"straw-hat",name:"Straw hat",code:"1f452",at:[47,22,58,-4],hat:!0},{id:"bow",name:"Bow",code:"1f380",at:[66,22,34,14]},{id:"cricket-cap",name:"Cricket cap",code:"1f9e2",at:[47,22,58,-6],hat:!0,need:{xp:400,topic:"cricket"}},{id:"headphones",name:"Headphones",code:"1f3a7",at:[50,43,103,0],need:{xp:200,category:"Music"}},{id:"hibiscus",name:"Hibiscus",code:"1f33a",at:[68,25,34,10],need:{xp:200,category:"India"}},{id:"helmet",name:"Player helmet",code:"1fa96",at:[51,20,60,0],hat:!0,need:{xp:300,category:"Gaming"}},{id:"top-hat",name:"Top hat",code:"1f3a9",at:[50,17,47,-5],hat:!0,need:{xp:400,category:"Movies"}},{id:"graduation-cap",name:"Graduation cap",code:"1f393",at:[50,20,54,0],hat:!0,need:{xp:600,category:"Science"}},{id:"crown",name:"Crown",code:"1f451",at:[50,18,43,0],hat:!0,need:{xp:3000}},{id:"party-hat",name:"Party hat",hat:!0,need:{gifts:1}},{id:"beanie",name:"Bobble hat",hat:!0,need:{gifts:7}},{id:"chef-hat",name:"Chef’s hat",hat:!0,need:{gifts:18}},{id:"propeller",name:"Propeller cap",hat:!0,need:{gifts:34}}],eyes:[null,{id:"glasses",name:"Glasses",code:"1f453",at:[50,54,66,0]},{id:"sunglasses",name:"Sunglasses",code:"1f576",at:[50,54,70,0],need:{days:3}},{id:"goggles",name:"Lab goggles",code:"1f97d",at:[50,54,74,0],need:{xp:200,category:"Science"}},{id:"dive-mask",name:"Dive mask",code:"1f93f",at:[52,52,72,0],need:{xp:300,category:"World"}},{id:"star-glasses",name:"Star glasses",need:{gifts:3}},{id:"heart-glasses",name:"Heart glasses",need:{gifts:14}}],back:[null,{id:"spotlight",name:"Spotlight",colors:["#ffe58a","#ff9a2b"]},{id:"lagoon",name:"Lagoon",colors:["#8ff0e0","#1a8fd1"]},{id:"sunset",name:"Sunset",code:"1f305",need:{xp:300}},{id:"skyline",name:"Skyline",code:"1f3d9",need:{xp:200,category:"TV shows"}},{id:"night-city",name:"Night city",code:"1f303",need:{xp:200,category:"Tech"}},{id:"sunrise",name:"Mountain sunrise",code:"1f304",need:{xp:200,category:"Sports"}},{id:"galaxy",name:"Galaxy",code:"1f30c",need:{xp:200,topic:"space"}},{id:"shooting-star",name:"Shooting star",code:"1f320",need:{xp:1000}},{id:"diwali",name:"Diwali sparkler",code:"1f387",need:{xp:600,category:"India"}},{id:"fireworks",name:"Fireworks",code:"1f386",need:{days:7}},{id:"confetti",name:"Confetti",need:{gifts:2}},{id:"candy",name:"Candy stripes",need:{gifts:10}},{id:"rainbow",name:"Rainbow",need:{gifts:28}}],title:[null,{id:"rookie",name:"Rookie"},{id:"quick-thinker",name:"Quick thinker",need:{xp:500}},{id:"quizmaster",name:"Quizmaster",need:{xp:2000}},{id:"legend",name:"Legend",need:{xp:6000}},{id:"on-fire",name:"On fire",need:{days:7}},{id:"unstoppable",name:"Unstoppable",need:{days:30}},{id:"desi-at-heart",name:"Desi at heart",need:{xp:300,category:"India"}},{id:"bharat-expert",name:"Bharat expert",need:{xp:1500,category:"India"}},{id:"cricket-captain",name:"Cricket captain",need:{xp:900,topic:"cricket"}},{id:"football-fanatic",name:"Football fanatic",need:{xp:400,topic:"football"}},{id:"bollywood-star",name:"Bollywood star",need:{xp:400,topic:"bollywood"}},{id:"movie-buff",name:"Movie buff",need:{xp:600,category:"Movies"}},{id:"binge-watcher",name:"Binge watcher",need:{xp:600,category:"TV shows"}},{id:"music-maestro",name:"Music maestro",need:{xp:600,category:"Music"}},{id:"game-hero",name:"Game hero",need:{xp:600,category:"Gaming"}},{id:"lab-genius",name:"Lab genius",need:{xp:900,category:"Science"}},{id:"tech-wizard",name:"Tech wizard",need:{xp:600,category:"Tech"}},{id:"globetrotter",name:"Globetrotter",need:{xp:600,category:"World"}},{id:"foodie",name:"Foodie",need:{xp:300,category:"Food"}},{id:"art-lover",name:"Art lover",need:{xp:400,category:"Arts"}},{id:"trendsetter",name:"Trendsetter",need:{xp:400,category:"Lifestyle"}},{id:"the-boss",name:"The boss",need:{xp:400,category:"Business"}},{id:"poll-expert",name:"Poll expert",need:{xp:400,category:"Politics"}},{id:"class-clown",name:"Class clown",need:{xp:300,category:"Comedy"}},{id:"early-bird",name:"Early bird",need:{gifts:5}},{id:"regular",name:"The regular",need:{gifts:23}},{id:"goal-getter",name:"Goal getter",need:{gifts:40}}]};var Nw=[...new Set(Fm.flatMap((e)=>as[e]).map((e)=>e?.need?.days).filter(Boolean))].sort((e,t)=>e-t);function ql(e){let t=Number.isSafeInteger(e)&&e>=0?e:0,n={mascot:t%12};t=Math.floor(t/12);for(let i of Fm){let s=t%Um[i];n[i]=as[i][s]?s:0,t=Math.floor(t/Um[i])}n.kind=Ov[t%8]?t%8:0,t=Math.floor(t/8);for(let i of Bv)n[i]=ta[t%16]?t%16:0,t=Math.floor(t/16);return n}var na=Math.PI,or="#231d30",$l="#fffaf0",Om="#204ac6",ia="#fa2e62",Wn="#ffc121";function Bm(e){let t=new Vt;t.name=e;function n(o,l,c,h,u,d=1){let f=new yn({color:l,roughness:0.36,metalness:l===Wn?0.36:0.05,transparent:d<1,opacity:d,depthWrite:d===1,side:xt}),_=new st(o,f);return _.position.set(c,h,u),_.castShadow=_.receiveShadow=d===1,t.add(_),_}function i(o,l,c,h,u,d,f,_){let x=n(new js(1,36,24),o,l,c,h,_);return x.scale.set(u,d,f),x}function s(o,l,c,h,u=c){return n(new kr(u,c,h,64),o,0,l,0)}function r(o,l,c,h=!1){let u=new Ks(l.map((d)=>new I(...d)),h);return n(new Ya(u,72,c,10,h),o,0,0,0)}let a=[-1,1];switch(e){case"straw-hat":i("#edac4d",0,0.655,0,1.14,0.073,1.06),s("#ffd06e",0.83,0.689,0.37,0.587),s("#e74736",0.769,0.692,0.103,0.667);break;case"bow":for(let o of a)i(ia,0.65+o*0.151,0.738,0.59,0.186,0.146,0.089).rotation.z=o*0.26;i("#d31947",0.65,0.738,0.68,0.083,0.112,0.069);break;case"cricket-cap":case"propeller":case"helmet":{let o=e==="helmet"?"#7949dc":e==="propeller"?"#e43543":Om;if(i(o,0,0.53,0,0.948,0.568,0.912),i(o,0,0.597,0.688,0.757,0.065,0.524),i(Wn,0,1.104,0,0.083,0.046,0.083),e==="propeller")s(Wn,1.17,0.032,0.13),i("#32d6ca",0,1.244,0,0.5,0.031,0.098).name="Rotor";else if(e==="helmet"){for(let l of a)i(o,0.89*l,0.283,0.05,0.14,0.355,0.355);s(Wn,0.748,0.881,0.069,0.84)}else i($l,0,0.805,0.794,0.115,0.106,0.037);break}case"headphones":r(or,Array.from({length:19},(o,l)=>[1.035*Math.cos(l*na/18),0.05+1.02*Math.sin(l*na/18),-0.132]),0.071);for(let o of a)i(or,o*1.03,0.029,0,0.158,0.35,0.292),i("#465378",o*1.139,0.029,0,0.119,0.294,0.245),i(Wn,o*1.248,0.029,0,0.018,0.12,0.106);break;case"hibiscus":for(let o=0;o<5;o++){let l=2*na*o/5;i(ia,0.69+0.14*Math.cos(l),0.551+0.14*Math.sin(l),0.596,0.16,0.109,0.067).rotation.z=l}i(Wn,0.69,0.551,0.677,0.084,0.084,0.058);break;case"top-hat":s(or,0.687,0.916,0.092),s(or,0.954,0.608,0.55,0.669),s(ia,0.817,0.643,0.116,0.657);break;case"graduation-cap":s(or,0.776,0.681,0.271),n(new Ci(1.45,0.103,1.45),or,0,0.954,0).rotation.y=na/4,r(Wn,[[0,1.032,0],[0.99,0.997,0],[1.024,0.748,0.06],[1.02,0.453,0.093]],0.023),i(Wn,1.02,0.433,0.093,0.061,0.13,0.06);break;case"crown":{s(Wn,0.811,0.727,0.21,0.715);let o=new kr(0.792,0.721,0.3,16,1,!0),l=o.attributes.position;for(let c=0;c<=16;c++)if(c%2)l.setY(c,-0.116);nr(o),n(o,Wn,0,1.035,0);for(let c=0;c<8;c++){let h=c*na/4;i(Wn,0.792*Math.sin(h),1.189,0.792*Math.cos(h),0.06,0.06,0.06),i(c%2?Om:ia,0.723*Math.sin(h),0.836,0.723*Math.cos(h),0.076,0.09,0.076)}break}case"party-hat":s("#7941ec",1.078,0.566,0.677,0.026),i(Wn,0,1.45,0,0.102,0.102,0.102);for(let o=0;o<3;o++)s(ia,0.854+o*0.163,0.512-o*0.13,0.065,0.46-o*0.13);break;case"beanie":i("#ed335d",0,0.616,0,0.87,0.505,0.843),s("#c11941",0.647,0.908,0.186,0.877),i($l,0,1.178,0,0.168,0.168,0.168);break;case"chef-hat":s($l,0.852,0.654,0.314,0.721);for(let o=-1;o<=1;o++)i($l,o*0.443,1.07-0.064*Math.abs(o),0,0.442,0.31,0.719);break;default:{let o=e==="heart-glasses",l=e==="star-glasses",c=e==="goggles",h=e==="dive-mask",u=e==="sunglasses",d=l||c?Wn:o||h?ia:or;r(d,[[-0.082,0.103,1.076],[0,0.142,1.096],[0.082,0.103,1.076]],0.035);for(let f of a){let _=f*0.333,x=Array.from({length:l?10:48},(p,m)=>{let v=2*na*m/(l?10:48),w=l?m%2?0.222:0.348:0.289;if(o)return[_+0.282*Math.sin(v)**3,0.119+0.018*(13*Math.cos(v)-5*Math.cos(2*v)-2*Math.cos(3*v)-Math.cos(4*v)),1.086];return[_+w*Math.sin(v),0.083+w*Math.cos(v)*(l?1:0.865),1.085]});if(r(d,x,l?0.046:0.039,!0),!l&&!o)i(u?"#191329":c||h?"#62dafa":"#e6fbff",_,0.083,1.077,0.284,0.237,0.041,u?0.91:0.21);r(d,[[0.59*f,0.112,1.058],[0.795*f,0.125,0.789],[1.004*f,0.094,0.25],[0.993*f,0.017,-0.277]],0.035)}if(h||c)r(d,[[-0.661,0.021,1.07],[-0.615,0.337,1.064],[0,0.385,1.064],[0.615,0.337,1.064],[0.661,0.021,1.07]],0.045)}}return t}function Yl(e,t){let n=as.head.map((s)=>{if(!s)return null;let r=Bm(s.id);return r.visible=!1,e.add(r),r});for(let s of as.eyes.slice(1)){let r=Bm(s.id);r.visible=!1,e.add(r),t.push({name:s.name,parts:[r]})}let i=0;return{hat(s){i=s},step(s,r){n.forEach((l,c)=>{if(l)l.visible=c===i&&r<0.34});let a=n[i]?.getObjectByName("Rotor");if(a)a.rotation.y+=s*5;let o=as.head[i]?.hat&&r<0.34;e.getObjectByName("Crown").visible=!o,e.getObjectByName("Forelock").visible=!o}}}var Fu={cool:[0.91,0.94,0,1.23,0.77,0,0.24,-0.07,0],neutral:[0,0,0,1.08,0.86,0.003,-0.106,-0.106,0],proud:[0.19,1,0,0.62,0.32,0.018,0.32,0.26,0.24],oops:[0.38,-0.76,0.58,0.98,0.77,0.035,-0.46,-0.35,-0.105],wry:[0.055,0.62,0,0.93,0.62,0.012,-0.36,0.16,0.025],grin:[0.49,1,0,1,0.62,0.03,0.21,-0.08,0.04],happy:[0.99,1,0,1.24,0.61,0.037,0.21,-0.09,0.07],wink:[0.75,1,0,1.26,0.65,0.03,0.28,-0.16,0.08],laugh:[1,1,0,-0.12,-0.16,0.023,0.15,-0.04,0.1],think:[0.03,-0.3,0,0.9,0.74,0.004,0.35,-0.26,0.015],wow:[0.92,0,1,1.45,1.19,0.081,0.04,-0.11,0.18],sad:[0.04,-0.97,0,0.87,0.87,-0.046,-0.46,-0.49,-0.23],angry:[0.12,-0.89,0,0.36,0.71,-0.093,0.62,0.58,0.15],sleepy:[0.085,0,0,0.08,0.44,-0.075,-0.11,-0.19,-0.18]},zw=Object.keys(Fu);function zm(){let e=new Map;return(t,n,i,s,r,a,o={})=>{let l=Fu[t]??Fu.cool,c=Math.max(1,Math.ceil(a*120)),h=a/c;function u(p,m,v=25,w=0.82){let b=e.get(p);if(!b)b=[m,0],e.set(p,b);for(let T=0;T<c;T++)b[1]+=(v*v*(m-b[0])-2*w*v*b[1])*h,b[0]+=b[1]*h;return b[0]}let d=u("crest",l[8]+r,17,0.43),f={face:[u("open",o.open??l[0]),u("curve",o.curve??l[1]),u("round",o.round??l[2])],Crown:[[d*0.12,0,d*0.19]],Forelock:[[0,0,u("lock",d*0.13,20,0.48)]]},_=f.face[0]=Math.max(0,Math.min(1,f.face[0]));f.Maxilla=[[-0.12*_,0,0]],f.Mandible=[[0.505*_,0,0]];let x=u("bias",t==="angry"?0.36:t==="sad"?-0.24:0);for(let[p,m]of[["L",1],["R",-1]]){let v=u("squint"+p,t==="oops"&&m>0?0.74:t==="wry"&&m<0?0.41:0,31),w=u("wink"+p,t==="wink"&&m<0?1:0,33),b=Math.min(1,Math.max(s,w,v,o["lid"+p]??0)),T=u("lift"+p,0.43+(o["brow"+p]??l[5])-0.038*m*u("arch"+p,t==="neutral"?0:1)-0.05*w),E=u("slope"+p,l[m>0?6:7]);f["Brow"+p]=[[0,0,m*E],[m*0.303,T,0.773-(T-0.425)*0.58]],f["Look"+p]=[[-(o.up??i),(o.gaze??n)-m*0.044,0]],f["Upper"+p]=[[-u("high"+p,l[3],32)*(1-b)-0.112*b,0,m*x]],f["Lower"+p]=[[u("low"+p,l[4],32)*(1-b)-0.15*b,0,m*x]]}return f}}function zv(e,t,n,i){let s=new DataView(e),r=0;while(r<e.byteLength){let a=new TextDecoder().decode(new Uint8Array(e,r,16)).split("\x00")[0],o=t[a],l=s.getUint32(r+16,!0);r+=20;let c=new Ts;c.setAttribute("position",new lt([-1,0,0,1,0,0,-1,0.55,0,1,0.55,0,0,1,0],3)),c.setIndex([0,1,2,2,1,3,2,3,4]);for(let[d,f,_]of[["p",0,20000],["n",6,127],["d",9,480]]){let x=new Float32Array(3*l);for(let p=0;p<l;p++)for(let m=0;m<3;m++){let v=r+p*12+f;x[3*p+m]=(f?s.getInt8(v+m):s.getInt16(v+m*2,!0))/_}c.setAttribute(d,new Dn(x,3))}r+=12*l,c.instanceCount=i?Math.ceil(l*0.64):l;let h=new gi({side:xt,uniforms:{colour:{value:o.material.color},lag:n.u.uLin,wind:n.u.uTime,bolt:{value:a==="Lightning"?1:0},width:{value:(a.startsWith("Arch")?0.0033:a==="Lightning"?0.0039:0.0054)*(i?1.38:1)},stroke:n.u.uTouch,drag:n.u.uDrag,local:{value:new Ae}},vertexShader:`attribute vec3 p,n,d; uniform mat4 local; uniform vec4 stroke;
      uniform vec3 colour,lag,drag; uniform float wind,width,bolt; varying vec3 tint;
      void main(){
        float t=position.y, seed=fract(dot(p,vec3(91.13,61.91,32.73)));
        vec3 q=(local*vec4(p,1.)).xyz-stroke.xyz;
        float touch=stroke.w*exp(-dot(q,q)*25.);
        vec3 bend=lag*.34+vec3(.008*sin(wind*2.+8.*p.x),0.,0.)+touch*(drag-.07*n);
        vec3 v=normalize(d+bend*length(d)*6.+vec3(.0001))*length(d);
        vec3 side=normalize(cross(normalMatrix*d,vec3(0.,0.,1.))+vec3(.00001));
        vec3 pos=p+n*(length(d)*.13*4.*t*(1.-t)-.002)+mix(d,v,t)*t;
        vec3 view=(modelViewMatrix*vec4(pos,1.)).xyz+side*width*position.x*(1.-.42*t);
        vec3 N=normalize(normalMatrix*(n+normalize(d)*.13));
        float light=.54+.64*max(0.,dot(N,normalize(vec3(-.43,.78,.68))));
        float edge=pow(1.-abs(N.z),3.);
        tint=(colour*light+edge*vec3(1.,.49,.16))*(.76+.43*seed)*(.55+.69*t);
        tint+=bolt*vec3(.37,.224,.008)*(.34+t);
        gl_Position=projectionMatrix*vec4(view,1.);
      }`,fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),u=new st(c,h);u.frustumCulled=!1,u.onBeforeRender=()=>h.uniforms.local.value.copy(t.DashFace.parent.parent.matrixWorld).invert().multiply(o.matrixWorld),o.add(u)}}async function km({meshes:e,face:t,coat:n,plumage:i,hood:s,strings:r,quills:a,crest:o,looks:l,see:c,phone:h}){let[u,d]=await Promise.all([new ar().loadAsync("/dash/face.glb"),fetch("/dash/down.bin").then((C)=>C.arrayBuffer())]),f={};u.scene.traverse((C)=>{if(f[C.name]=C,!C.isMesh)return;if(C.castShadow=C.receiveShadow=!0,C.material.side=xt,/^(Light|Glint|Pupil|Iris|Tongue|Smile|Inner|Gape)/.test(C.name))C.material=new Hn({color:C.material.color,side:xt}),C.castShadow=!1});let _=f.DashFace;f.Plumage.material.roughness=0.98,f.Plumage.material.onBeforeCompile=(C)=>{C.vertexShader=`varying vec3 vLocalFur;
`+C.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vLocalFur=position;`),C.fragmentShader=`varying vec3 vLocalFur;
`+C.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float fuzz=fract(sin(dot(floor(vLocalFur*1050.),vec3(12.,79.,113.)))*4375.);
      diffuseColor.rgb*=.84+.24*fuzz;`)},_.position.set(0,2.656,0),_.scale.set(0.756,0.755,0.693),t.eyes.forEach((C)=>C.group.visible=!1),t.brows.mesh.visible=!1,t.group.add(_);for(let C of["mouth","tongue","beak"])e[C].visible=!1;let x=e.skin.geometry,p=x.attributes.position,m=x.index.array,v=[];for(let C=0;C<m.length;C+=3)if(p.getY(m[C])<1.92)v.push(m[C],m[C+1],m[C+2]);x.setIndex(v);for(let C of o)C.wide=0;for(let C of[n,i]){let O=C.geometry,{aM:U}=O.attributes,N=0;for(let W=0;W<U.count;W++)if(U.getX(W)>0){for(let Q of Object.values(O.attributes))if(Q.isInstancedBufferAttribute)Q.copyAt(N,Q,W);N++}O.instanceCount=N}zv(d,f,n,h),l.unshift({name:"No glasses",parts:[]});let w=Yl(_,l);c(0);let b=zm(),T={},E=[f.Smile,f.Tongue];f.Bill.traverse((C)=>{if(C.morphTargetDictionary)E.push(C)});function g(C){f.Bill.visible=C,f.Smile.visible=f.Tongue.visible=!C}g(!0);let y=new _e(-0.45,0.377);function P(C,O){let U=new Re(C);for(let W of["Plumage","LidUpperL","LidLowerL","LidUpperR","LidLowerR"])f[W].material.color.copy(U);e.skin.material.color.copy(U);for(let W of[n,i]){let Q=W.geometry.attributes.aC;for(let z=0;z<W.geometry.instanceCount;z++)Q.setXYZ(z,Math.sqrt(U.r),Math.sqrt(U.g),Math.sqrt(U.b));Q.needsUpdate=!0}let N=U.clone().lerp(new Re("#ffbf19"),0.34);if(a.list.forEach((W,Q)=>{U.toArray(a.c0.array,Q*3),N.toArray(a.c1.array,Q*3)}),a.c0.needsUpdate=a.c1.needsUpdate=!0,O){for(let W of[e.hoodie,e.sleeve,e.pocket,s.mesh,e.rib])W.material.color.set(O).multiplyScalar(W===e.rib?0.71:1),W.material.sheenColor.copy(W.material.color);r.forEach((W)=>W.group.children[0].material.color.set(O).multiplyScalar(0.55))}}P("#ff6806","#73c21e");function D(C,O,U,N,W){w.step(C,s.s);let Q=O==="cool"&&!W&&!U&&N<1.85,z=Q?-0.45:t.gaze.x,ie=Q?0.377:t.gaze.y,Y=O,ne=1-Math.exp(-C*29);y.x+=(z-y.x)*ne,y.y+=(ie-y.y)*ne;let Pe=Y==="laugh"&&T.open==null?{...T,open:0.83+0.16*Math.sin(15*N)}:T,Ce=b(Y,y.x,y.y,t.shut,n.u.uLin.value.y,C,Pe);for(let[ee,le]of Object.entries(Ce))if(ee==="face"){for(let De of E){let{morphTargetDictionary:Oe,morphTargetInfluences:ke}=De;if(Oe.Open!==void 0)ke[Oe.Open]=le[0];if(Oe.Curve!==void 0)ke[Oe.Curve]=le[1];if(Oe.Round!==void 0)ke[Oe.Round]=le[2]}f.BillTongue.visible=le[0]>0.23}else if(f[ee].rotation.set(...le[0],"YXZ"),le[1])f[ee].position.fromArray(le[1]);f.Crown.scale.set(1-0.43*s.s,1-0.49*s.s,1-0.65*s.s)}return{nodes:f,update:D,dye:P,beak:g,hat:w.hat,custom:T,surface:f.Plumage}}var Pt=(e,t)=>`<path d="${e}" fill="${t}"/>`,Xt=(e,t,n)=>`<path d="${e}" fill="none" stroke="${t}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"/>`,Rt=(e,t,n,i)=>`<circle cx="${e}" cy="${t}" r="${n}" fill="${i}"/>`,ho=(e,t,n,i,s,r=0)=>`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${i}" fill="${s}"${r?` transform="rotate(${r} ${e} ${t})"`:""}/>`,qn=(e,t,n,i,s,r)=>`<rect x="${e}" y="${t}" width="${n}" height="${i}" rx="${s}" fill="${r}"/>`,Is=(e,t,n,i)=>Array.from({length:e},(s,r)=>`<g transform="rotate(${r*360/e} ${t} ${n})">${i}</g>`).join(""),Ui=(e,t,n,i)=>Pt(`M${e} ${t-n}l${n*0.28} ${n*0.72}l${n*0.72} ${n*0.28}l${-n*0.72} ${n*0.28}l${-n*0.28} ${n*0.72}l${-n*0.28} ${-n*0.72}l${-n*0.72} ${-n*0.28}l${n*0.72} ${-n*0.28}z`,i),os="#15141a",Ou=[["Sky","#2ea7f2","#b5e61d","#ffd23f"],["Coral","#ff6a55","#1f3b73","#ffd9c9"],["Mint","#1fbf90","#ff8f1f","#d2fbe9"],["Grape","#8a55f0","#ffd23f","#e2d5ff"],["Sunny","#ffc21a","#e8432f","#fff0b0"],["Berry","#ec4b93","#0f8f9c","#ffd3e4"],["Ocean","#2353d8","#ff7a59","#c9dcff"],["Tangerine","#ff8c1a","#7a3be8","#ffe3bf"],["Forest","#2f8f4a","#ffd23f","#d9f3c0"],["Lilac","#bd93fb","#33107a","#f0e6ff"],["Night","#3f3f5c","#ff5d8f","#d3d3e8"],["Snow","#f3f5fa","#e8432f","#8fd0ff"]],kv=Ou.map((e,t)=>t===0?["Flame","#ff6d12","#73c21e","#ffdc7a"]:t===7?Ou[0]:e),Xm=(e)=>e?Ou:kv;var Hv={"straw-hat":()=>Pt("M58 52C58 14 74 2 100 2S142 14 142 52z","#ffd97a")+Pt("M57 38C80 48 120 48 143 38V54C120 62 80 62 57 54z","#e8432f")+ho(100,56,78,13,"#ffc83d"),bow:()=>`<g transform="rotate(16 140 48)">${Pt("M140 48L112 28C104 24 100 32 100 48S104 72 112 68zM140 48L168 28C176 24 180 32 180 48S176 72 168 68z","#ff5d8f")}${qn(130,38,20,20,8,"#c92762")}</g>`,"cricket-cap":()=>Pt("M46 64C44 24 70 6 102 6S156 26 154 64C122 52 78 52 46 64z","#1d4fd8")+Pt("M40 66C70 48 126 46 176 62C186 68 180 78 168 76C130 66 80 66 44 74z","#12348f")+Rt(101,7,6,"#ffd23f")+Ui(100,34,13,"#ffd23f"),headphones:()=>Xt("M34 104C26 14 174 14 166 104","#23232e",13)+qn(18,84,28,52,13,"#ff5d49")+qn(154,84,28,52,13,"#ff5d49"),hibiscus:()=>Is(5,144,50,ho(144,30,14,20,"#ff3d6e"))+Rt(144,50,9,"#a80f3c")+Xt("M146 48L162 34","#ffd23f",5),helmet:()=>Pt("M30 92C28 34 58 10 100 10S172 34 170 92L152 78C130 62 70 62 48 78z","#5b4be8")+Pt("M88 11h24l4 52c-10-2-22-2-32 0z","#ffd23f")+Xt("M42 70C74 52 126 52 158 70","#33248f",7),"top-hat":()=>Pt("M62 50L56-14C80-22 120-22 144-14L138 50z","#23232e")+Pt("M60 28C84 36 116 36 140 28L138 50H62z","#e8432f")+ho(100,52,66,11,"#15141a"),"graduation-cap":()=>Pt("M58 34h84v28c-24-12-60-12-84 0z","#15141a")+Pt("M100-8L186 24L100 54L14 24z","#2b2b3a")+Xt("M100 24L160 34V66","#ffd23f",5)+qn(153,62,14,20,5,"#ffd23f"),crown:()=>Pt("M52 58L42 6L74 28L100-8L126 28L158 6L148 58C120 48 80 48 52 58z","#ffc21a")+Rt(100,34,7,"#e8432f")+Rt(70,40,5,"#1f6bff")+Rt(130,40,5,"#1f6bff")+Rt(42,5,6,"#ffe58a")+Rt(100,-9,6,"#ffe58a")+Rt(158,5,6,"#ffe58a")};Object.assign(Hv,{"party-hat":()=>Pt("M100-20L142 54C114 44 86 44 58 54z","#7a3be8")+Pt("M88 2L112 1L120 16L78 24zM70 34L125 26L134 42L62 48z","#ffd23f")+Pt("M58 54C86 44 114 44 142 54L140 62C114 54 86 54 60 62z","#ff5d8f")+Is(8,100,-16,Xt("M100-16V-27","#ff5d8f",7)),beanie:()=>Pt("M42 62C42 20 66 4 100 4S158 20 158 62z","#1fbf90")+Xt("M72 18C64 30 62 42 62 56M100 10V54M128 18C136 30 138 42 138 56","#148a67",6)+qn(34,48,132,24,12,"#f3f5fa")+Rt(100,0,15,"#f3f5fa"),"chef-hat":()=>Rt(66,14,26,"#fff")+Rt(134,14,26,"#fff")+Rt(100,2,32,"#fff")+Pt("M58 18h84l-4 40C114 50 86 50 62 58z","#fff")+Pt("M62 42C86 34 114 34 138 42L137 60C114 52 86 52 63 60z","#d9dce8"),propeller:()=>Pt("M46 62C46 26 68 10 100 10S154 26 154 62C120 50 80 50 46 62z","#e8432f")+Pt("M80 54C78 32 86 16 100 10C114 16 122 32 120 54C106 51 94 51 80 54z","#ffd23f")+Xt("M100 10V-6","#23232e",6)+ho(76,-8,26,8,"#1d4fd8",8)+ho(124,-8,26,8,"#1fbf90",-8)+Rt(100,-8,6,"#23232e")});var Gv=(e,t=9)=>`<rect x="40" y="70" width="55" height="52" rx="19" fill="none" stroke="${e}" stroke-width="${t}"/><rect x="105" y="70" width="55" height="52" rx="19" fill="none" stroke="${e}" stroke-width="${t}"/>`+Xt("M95 90h10",e,t)+Xt("M38 88L30 84M162 88L170 84",e,t),Vv={plain:()=>Gv(os),glasses:()=>[68,132].map((e)=>`<circle cx="${e}" cy="96" r="29" fill="none" stroke="${os}" stroke-width="8"/>`).join("")+Xt("M97 92h6",os,8)+Xt("M38 90L30 86M162 90L170 86",os,8),sunglasses:()=>Pt("M32 74H168V84C168 112 158 126 134 126C114 126 108 108 104 92H96C92 108 86 126 66 126C42 126 32 112 32 84z",os)+Xt("M52 88L64 86M124 88L136 86","#ffffff90",7),goggles:()=>Xt("M34 96H22M166 96H178","#174a6c",16)+qn(34,64,132,66,30,"#ffb400")+qn(44,74,112,46,21,"#c4fff3")+[70,130].map((e)=>Rt(e,98,13,os)+Rt(e+4,93,4,"#fff")).join(""),"dive-mask":()=>Xt("M30 92H18M170 92H182",os,14)+Pt("M34 78C34 66 44 60 56 60H144C156 60 166 66 166 78V104C166 124 152 132 138 132C122 132 116 112 100 112S78 132 62 132C48 132 34 124 34 104z","#e8432f")+Pt("M46 80C46 74 50 71 58 71H142C150 71 154 74 154 80V102C154 114 146 120 137 120C126 120 118 101 100 101S74 120 63 120C54 120 46 114 46 102z","#9fe4ff")+[70,130].map((e)=>Rt(e,94,12,os)+Rt(e+4,89,4,"#fff")).join("")},Hm=(e)=>[68,132].map(e).join("");Object.assign(Vv,{"star-glasses":()=>Hm((e)=>`<path d="M${e} 58l11 23 26 3-19 18 5 25-23-12-23 12 5-25-19-18 26-3z" fill="#ffd23f" stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"/>`+Rt(e,97,15,"#fff")+Rt(e,98,9,os)+Rt(e+3,94,3,"#fff"))+Xt("M95 90h10","#ffd23f",9),"heart-glasses":()=>Hm((e)=>`<path d="M${e} 126C${e-46} 98 ${e-34} 66 ${e-14} 68C${e-6} 69 ${e} 78 ${e} 78S${e+6} 69 ${e+14} 68C${e+34} 66 ${e+46} 98 ${e} 126z" fill="#ff3d6e" stroke="#ff3d6e" stroke-width="7" stroke-linejoin="round"/>`+Xt(`M${e-18} 82l-3 7`,"#ffc2d2",6))+Xt("M94 84h12","#ff3d6e",8)});var Xn=(e,...t)=>qn(-20,-20,240,240,0,e)+t.join(""),Gm=(e,t)=>Pt("M-4 200V96h34V62h34v52h20V44h38v64h24V74h32v40h26v86z",e)+[[40,76],[40,96],[96,60],[96,80],[116,60],[116,80],[156,90],[156,108],[10,114],[180,128]].map(([n,i])=>qn(n,i,9,11,2,t)).join(""),Wv={spotlight:()=>Xn("#ffc93d",Is(12,100,110,Pt("M100 110L84-60H116z","#ffe08a"))),lagoon:()=>Xn("#6fe0d6",Pt("M-4 96c26-16 52-16 78 0s52 16 78 0s30-10 52-4v120H-4z","#34b6d3"),Pt("M-4 134c26-16 52-16 78 0s52 16 78 0s30-10 52-4v80H-4z","#1a8fd1")),sunset:()=>Xn("#ff8a5c",Rt(100,96,72,"#ffd23f"),qn(-4,120,208,90,0,"#7a3be8"),qn(40,132,120,8,4,"#ffd23f")),skyline:()=>Xn("#9ccdf0",Gm("#23417f","#ffd23f")),"night-city":()=>Xn("#1c1470",Rt(158,40,20,"#ffe58a"),Ui(34,34,10,"#fff"),Ui(90,20,7,"#fff"),Gm("#4b3fe0","#ffd23f")),sunrise:()=>Xn("#ffd9a0",Rt(100,84,52,"#ff8f1f"),Pt("M-4 200V130L52 60l46 60l40-40l66 70v60z","#0e7a4c")),galaxy:()=>Xn("#2a1467",Rt(36,56,24,"#ff6b57"),'<ellipse cx="36" cy="58" rx="40" ry="9" fill="none" stroke="#ffd23f" stroke-width="6" transform="rotate(-18 36 58)"/>',Rt(170,46,14,"#1fc8b4"),Ui(104,22,9,"#fff"),Ui(182,96,8,"#fff"),Ui(12,112,8,"#fff")),"shooting-star":()=>Xn("#23417f",Xt("M172 18L196-6M150 26L186-10","#8fb2ff",8),Ui(152,36,26,"#ffd23f"),Ui(30,40,9,"#fff"),Ui(14,96,7,"#fff"),Ui(78,16,7,"#fff")),diwali:()=>Xn("#7a1f5c",Is(12,40,46,Xt("M40 34V16","#ffd23f",5)),Rt(40,46,7,"#fff"),Is(12,162,40,Xt("M162 30V16","#ff8f1f",5)),Rt(162,40,6,"#fff")),fireworks:()=>Xn("#15324f",Is(10,38,50,Xt("M38 38V18","#ff5d8f",6)),Is(10,164,44,Xt("M164 32V12","#1fc8b4",6)),Is(8,100,12,Xt("M100 4V-8","#ffd23f",5)))};Object.assign(Wv,{confetti:()=>Xn("#ff8fb8",...[[16,26,20,"#ffd23f"],[52,10,60,"#7a3be8"],[96,22,10,"#fff"],[150,14,40,"#1fbf90"],[184,40,75,"#ffd23f"],[20,78,50,"#1fbf90"],[178,90,15,"#7a3be8"],[10,128,30,"#fff"],[190,136,60,"#fff"],[40,48,80,"#fff"],[164,58,5,"#fff"]].map(([e,t,n,i])=>`<rect x="${e-9}" y="${t-5}" width="18" height="10" rx="3" fill="${i}" transform="rotate(${n} ${e} ${t})"/>`)),candy:()=>Xn("#c9f5ec",...[0,1,2,3,4,5,6].map((e)=>Xt(`M${-60+e*52} 220L${60+e*52} -20`,"#7fe0cd",22))),rainbow:()=>Xn("#bfe6ff",...["#ff5d5d","#ff9a3d","#ffd23f","#3fcf86","#4d8dff","#8a55f0"].map((e,t)=>`<circle cx="100" cy="150" r="${138-t*12}" fill="${e}"/>`),Rt(100,150,66,"#bfe6ff"))});var Vm="#c07a0c";var $w=`<g transform="rotate(-24 152 134)">${qn(136,128,32,13,6,"#ffe0b8")+qn(146,128,12,13,2,"#f6c48c")+[149,155].map((e)=>Rt(e,132,1.3,Vm)+Rt(e,137,1.3,Vm)).join("")}</g>`;var Wm="M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106h-5C10 96 5 82 3 64l7-6-7.500-2C1 27 8 5 20 2z",Yw=`<svg viewBox="0 0 40 130" aria-hidden="true"><path class="edge" d="${Wm}"/><path fill="currentColor" d="${Wm}"/>
  <path fill="#000" opacity=".17" d="M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106H20z"/><path fill="#fff" opacity=".28" d="M20 2C32 5 37 17 37.800 32 32 24 26 20 20 19 14 20 8 24 2.600 33 5 16 11 4 20 2z"/>
  <path fill="none" stroke="#000" opacity=".16" stroke-width="1.600" stroke-linecap="round" d="M20 46 7 36M20 64 9 55M20 82 9 73M20 46l13-10M20 64l10-8M20 82l11-9"/>
  <path fill="none" stroke="#fff" opacity=".75" stroke-width="2.200" stroke-linecap="round" d="M20 22v82"/><path fill="none" stroke="#efe6d2" stroke-width="3.400" stroke-linecap="round" d="M20 104v23"/></svg>`;function Xv({meshes:e,face:t,coat:n,plumage:i,hood:s,strings:r,quills:a,crest:o,looks:l,see:c}){let h=new Vt;for(let y of["Crown","Forelock"])h.add(Object.assign(new Vt,{name:y}));h.position.set(0,2.63,-0.02),h.scale.set(0.75,0.75,0.7),t.group.add(h);let u=Yl(h,l),d=o.map((y)=>y.wide);c(0);let f=(y,P,D)=>0.3*y+0.59*P+0.11*D,_=new Re("#1fa4f5"),x=f(_.r,_.g,_.b),p=[n,i].map((y)=>y.geometry.attributes.aC),m=p.map((y)=>y.array.slice()),v=[a.c0,a.c1],w=v.map((y)=>y.array.slice()),b=[e.hoodie,e.sleeve,e.pocket,s.mesh,e.rib,...r.map((y)=>y.group.children[0])],T=[e.skin,e.lid,...b].filter(Boolean).map((y)=>y.material),E=T.map((y)=>[y.color.clone(),y.sheenColor?.clone()]);function g(y,P){if(T.forEach((D,C)=>{if(D.color.copy(E[C][0]),E[C][1])D.sheenColor.copy(E[C][1])}),p.forEach((D,C)=>D.array.set(m[C])),v.forEach((D,C)=>D.array.set(w[C])),y){let D=new Re(y),C=(O,U,N)=>Math.min(1.5,Math.max(0.12,f(O,U,N)/x));p.forEach((O)=>{for(let U=0;U<O.count;U++){let N=C(O.getX(U)**2,O.getY(U)**2,O.getZ(U)**2);O.setXYZ(U,Math.sqrt(Math.min(1,D.r*N)),Math.sqrt(Math.min(1,D.g*N)),Math.sqrt(Math.min(1,D.b*N)))}}),v.forEach((O)=>{let U=O.array;for(let N=0;N<U.length;N+=3){let W=C(U[N],U[N+1],U[N+2]);U[N]=D.r*W,U[N+1]=D.g*W,U[N+2]=D.b*W}});for(let O of[e.skin,e.lid])if(O)O.material.color.copy(D).multiplyScalar(0.7)}if(P)for(let D of b)D.material.color.set(P).multiplyScalar(D===e.rib?0.71:r.some((C)=>C.group.children[0]===D)?0.55:1),D.material.sheenColor?.copy(D.material.color);for(let D of[...p,...v])D.needsUpdate=!0}return{dye:g,hat(y){u.hat(y),o.forEach((P,D)=>{P.wide=as.head[y]?.hat?0:d[D]})},update:(y)=>u.step(y,s.s)}}var qv=(e,t,n)=>n==="tall"?{from:[-3.51,3.7,17],look:2.84}:n==="head"?{from:[-1.15,3.35,Math.max(7.4,4.4*t/e+3.4)],look:3}:n==="face"?{from:[-1.5,3,Math.max(8.6,5.2*t/e+4.4)],look:2.62}:n||t>420?{from:[-2.6,2.7,12.6],look:2.02}:{from:[-1.7,3.15,Math.max(8.4,5.6*t/e+4.6)],look:2.72};async function $v(e,t){let n=new EventTarget,i=(v)=>n.dispatchEvent(Object.assign(new Event("pointermove"),{clientX:v.clientX,clientY:v.clientY})),s,r,a=!0,o=0,l=0,c=(v,w,b)=>{if(r=qv(v,w,b),a||!s)s={from:[...r.from],look:r.look},a=!1;return s},h=await Uu(document.createElement("canvas"),{pack:e,clear:!0,frame:c,eyes:n,variant:t?Xv:km});if(addEventListener("pointermove",i),location.protocol==="http:")await h.addShoes("Low-top","/local/shoes.glb").catch(()=>{});let u=new I,d=new I(0,1,0),f=h.variant.update;h.variant.update=(v,...w)=>{if(f(v,...w),!r)return;let b=1-Math.exp(-v*7);r.from.forEach((T,E)=>{s.from[E]+=(T-s.from[E])*b}),s.look+=(r.look-s.look)*b,o+=(l-o)*(1-Math.exp(-v*(l?16:5))),h.camera.position.copy(u.fromArray(s.from).applyAxisAngle(d,-o)),h.orbit.target.set(0,s.look,0)},h.snap=()=>{a=!0,o=l=0},h.turn=(v)=>{if(l=v==null?0:l+v,v==null)o=Math.atan2(Math.sin(o),Math.cos(o))};let _=h.meshes.shorts?.material,x=_?.color.clone(),p={upper:h.paintJob.upper,straps:h.paintJob.straps},m;return h.dress=(v)=>{if(v===m)return;let w=ql(v),b=m==null?null:ql(m);m=v;let[,T,E]=Xm(t)[w.mascot],g=ta[w.hoodie]?.[1],y=(P)=>b?.[P]!==w[P];if(y("mascot")||y("hoodie"))t?h.variant.dye(w.mascot&&T,g??(w.mascot&&E)):h.variant.dye(w.mascot?T:"#ff6806",g??E);if(y("shorts")&&_)w.shorts?_.color.set(ta[w.shorts][1]).multiplyScalar(1.7):_.color.copy(x);if(y("shoes"))h.dyeShoe("upper",ta[w.shoes]?.[1]??p.upper),h.dyeShoe("straps",w.shoes?"#ffffff":p.straps);h.variant.hat(w.head),h.see(t||!w.eyes?w.eyes:w.eyes+1)},h.leave=()=>{h.stop(),removeEventListener("pointermove",i),h.canvas.remove(),h.renderer.dispose(),h.renderer.forceContextLoss()},h.run(1),h}var sa;function tE(e,t){if(sa?.kind===t)return sa.bird;sa?.bird.then((i)=>i.leave(),()=>{});let n={kind:t,bird:$v(e,t)};return n.bird.catch(()=>{if(sa===n)sa=null}),sa=n,n.bird}export{tE as hatch};
