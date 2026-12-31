var Zd="188",Ss={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},bs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Kd=0,zc=1,jd=2;var Ks=1,rl=2,Ur=3,Pi=0,Cn=1,xt=2,js=0,Uo=1,kc=2,Hc=3,Gc=4,ol=5;var Fr=100,Jd=101,Qd=102,ef=103,tf=104,al=200,Or=201,nf=202,sf=203,rf=204,of=205,af=206,lf=207,cf=208,hf=209,uf=210,df=211,ff=212,pf=213,mf=214,gf=0,_f=1,xf=2,Vc=3,yf=4,vf=5,Mf=6,Sf=7,bf=0,wf=1,Tf=2,Li=0,Wc=1,Xc=2,qc=3,$c=4,Yc=5,Zc=6,Fo=7;var Js=301,ws=302,Oo=303,Bo=304,Di=1000,Br=1001,ll=1002,In=1003,zr=1004;var zo=1005;var un=1006,cl=1007;var yi=1008;var vi=1009,Ef=1010,Af=1011,ko=1012,Kc=1013,Ts=1014,Mi=1015,ri=1016,jc=1017,Jc=1018,Qs=1020,Rf=35902,Cf=35899,If=1021,Pf=1022,Si=1023,er=1026,is=1027,Lf=1028,Qc=1029,tr=1030,eh=1031;var th=1033,hl=33776,ul=33777,dl=33778,fl=33779,nh=35840,ih=35841,sh=35842,rh=35843,oh=36196,ah=37492,lh=37496,ch=37488,hh=37489,pl=37490,uh=37491,dh=37808,fh=37809,ph=37810,mh=37811,gh=37812,_h=37813,xh=37814,yh=37815,vh=37816,Mh=37817,Sh=37818,bh=37819,wh=37820,Th=37821,Eh=36492,Ah=36494,Rh=36495,Ch=36283,Ih=36284,ml=36285,Ph=36286;var Lh=2300,gl=2301;var Dh=0,Ho=1,kr=2;var Go=3201;var Nh=0,Df=1,ss="",Es="srgb",Vn="srgb-linear",Uh="linear",Gt="srgb";var Nf=512,Uf=513,Ff=514,Fh=515,Of=516,Bf=517,Oh=518,Bh=519;var Vo=35048;var zh="300 es",kh=2000;function _0(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}var x0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};if(typeof Float16Array<"u")x0.Float16Array=Float16Array;function y0(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Dr(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function zf(){let e=Dr("canvas");return e.style.display="block",e}var td={},Nr=null;function No(...e){let t="THREE."+e.shift();if(Nr)Nr("log",t,...e);else console.log(t,...e)}function kf(e){let t=e[0];if(typeof t==="string"&&t.startsWith("TSL:")){let n=e[1];if(n&&n.isStackTrace)e[0]+=" "+n.getLocation();else e[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return e}function $e(...e){e=kf(e);let t="THREE."+e.shift();if(Nr)Nr("warn",t,...e);else{let n=e[0];if(n&&n.isStackTrace)console.warn(n.getError(t));else console.warn(t,...e)}}function tt(...e){e=kf(e);let t="THREE."+e.shift();if(Nr)Nr("error",t,...e);else{let n=e[0];if(n&&n.isStackTrace)console.error(n.getError(t));else console.error(t,...e)}}function ii(...e){let t=e.join(" ");if(t in td)return;td[t]=!0,$e(...e)}function Hf(e,t,n){return new Promise(function(i,s){function r(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:s();break;case e.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var Gf={[0]:0,[2]:6,[4]:4,[3]:5,[1]:1,[6]:2,[7]:7,[5]:3};class Ni{addEventListener(e,t){if(this._listeners===void 0)this._listeners={};let n=this._listeners;if(n[e]===void 0)n[e]=[];if(n[e].indexOf(t)===-1)n[e].push(t)}hasEventListener(e,t){let n=this._listeners;if(n===void 0)return!1;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let s=i.indexOf(t);if(s!==-1)i.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,e);e.target=null}}}var An=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],nd=1234567,Io=Math.PI/180,Ys=180/Math.PI;function Ui(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(An[e&255]+An[e>>8&255]+An[e>>16&255]+An[e>>24&255]+"-"+An[t&255]+An[t>>8&255]+"-"+An[t>>16&15|64]+An[t>>24&255]+"-"+An[n&63|128]+An[n>>8&255]+"-"+An[n>>16&255]+An[n>>24&255]+An[i&255]+An[i>>8&255]+An[i>>16&255]+An[i>>24&255]).toLowerCase()}function ht(e,t,n){return Math.max(t,Math.min(n,e))}function Hh(e,t){return(e%t+t)%t}function v0(e,t,n,i,s){return i+(e-t)*(s-i)/(n-t)}function M0(e,t,n){if(e!==t)return(n-e)/(t-e);else return 0}function Po(e,t,n){return(1-n)*e+n*t}function S0(e,t,n,i){return Po(e,t,1-Math.exp(-n*i))}function b0(e,t=1){return t-Math.abs(Hh(e,t*2)-t)}function w0(e,t,n){if(e<=t)return 0;if(e>=n)return 1;return e=(e-t)/(n-t),e*e*(3-2*e)}function T0(e,t,n){if(e<=t)return 0;if(e>=n)return 1;return e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10)}function E0(e,t){return e+Math.floor(Math.random()*(t-e+1))}function A0(e,t){return e+Math.random()*(t-e)}function R0(e){return e*(0.5-Math.random())}function C0(e){if(e!==void 0)nd=e;let t=nd+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function I0(e){return e*Io}function P0(e){return e*Ys}function L0(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function D0(e){return Math.pow(2,Math.ceil(Math.log2(e)))}function Wo(e){return Math.pow(2,Math.floor(Math.log2(e)))}function N0(e,t,n,i,s){let{cos:r,sin:o}=Math,a=r(n/2),l=o(n/2),c=r((t+i)/2),h=o((t+i)/2),u=r((t-i)/2),d=o((t-i)/2),f=r((i-t)/2),_=o((i-t)/2);switch(s){case"XYX":e.set(a*h,l*u,l*d,a*c);break;case"YZY":e.set(l*d,a*h,l*u,a*c);break;case"ZXZ":e.set(l*u,l*d,a*h,a*c);break;case"XZX":e.set(a*h,l*_,l*f,a*c);break;case"YXY":e.set(l*f,a*h,l*_,a*c);break;case"ZYZ":e.set(l*_,l*f,a*h,a*c);break;default:$e("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function _l(e){switch(e.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Gh(e,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return e;let n=_l(t);if(n===void 0)throw Error("THREE.MathUtils: Invalid component type.");return Math.max(e/n,-1)}function Vh(e,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return e;let n=_l(t);if(n===void 0)throw Error("THREE.MathUtils: Invalid component type.");return Math.round(e*n)}var It={DEG2RAD:Io,RAD2DEG:Ys,generateUUID:Ui,clamp:ht,euclideanModulo:Hh,mapLinear:v0,inverseLerp:M0,lerp:Po,damp:S0,pingpong:b0,smoothstep:w0,smootherstep:T0,randInt:E0,randFloat:A0,randFloatSpread:R0,seededRandom:C0,degToRad:I0,radToDeg:P0,isPowerOfTwo:L0,ceilPowerOfTwo:D0,floorPowerOfTwo:Wo,setQuaternionFromProperEuler:N0,normalize:Vh,denormalize:Gh};class Te{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,r=this.y-e.y;return this.x=s*n-r*i+e.x,this.y=s*i+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class wt{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,r,o){let a=n[i+0],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r+0],d=s[r+1],f=s[r+2],_=s[r+3];if(h!==_||a!==u||l!==d||c!==f){let x=a*u+l*d+c*f+h*_;if(x<0)u=-u,d=-d,f=-f,_=-_,x=-x;let p=1-o;if(x<0.9995){let g=Math.acos(x),v=Math.sin(g);p=Math.sin(p*g)/v,o=Math.sin(o*g)/v,a=a*p+u*o,l=l*p+d*o,c=c*p+f*o,h=h*p+_*o}else{a=a*p+u*o,l=l*p+d*o,c=c*p+f*o,h=h*p+_*o;let g=1/Math.sqrt(a*a+l*l+c*c+h*h);a*=g,l*=g,c*=g,h*=g}}e[t]=a,e[t+1]=l,e[t+2]=c,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,r){let o=n[i],a=n[i+1],l=n[i+2],c=n[i+3],h=s[r],u=s[r+1],d=s[r+2],f=s[r+3];return e[t]=o*f+c*h+a*d-l*u,e[t+1]=a*f+c*u+l*h-o*d,e[t+2]=l*f+c*d+o*u-a*h,e[t+3]=c*f-o*h-a*u-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let{_x:n,_y:i,_z:s,_order:r}=e,o=Math.cos,a=Math.sin,l=o(n/2),c=o(i/2),h=o(s/2),u=a(n/2),d=a(i/2),f=a(s/2);switch(r){case"XYZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"YXZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"ZXY":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"ZYX":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"YZX":this._x=u*c*h+l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h-u*d*f;break;case"XZY":this._x=u*c*h-l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h+u*d*f;break;default:$e("Quaternion: .setFromEuler() encountered an unknown order: "+r)}if(t===!0)this._onChangeCallback();return this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10],u=n+o+h;if(u>0){let d=0.5/Math.sqrt(u+1);this._w=0.25/d,this._x=(c-a)*d,this._y=(s-l)*d,this._z=(r-i)*d}else if(n>o&&n>h){let d=2*Math.sqrt(1+n-o-h);this._w=(c-a)/d,this._x=0.25*d,this._y=(i+r)/d,this._z=(s+l)/d}else if(o>h){let d=2*Math.sqrt(1+o-n-h);this._w=(s-l)/d,this._x=(i+r)/d,this._y=0.25*d,this._z=(a+c)/d}else{let d=2*Math.sqrt(1+h-n-o);this._w=(r-i)/d,this._x=(s+l)/d,this._y=(a+c)/d,this._z=0.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;if(n<0.00000001)if(n=0,Math.abs(e.x)>Math.abs(e.z))this._x=-e.y,this._y=e.x,this._z=0,this._w=n;else this._x=0,this._y=-e.z,this._z=e.y,this._w=n;else this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n;return this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ht(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();if(e===0)this._x=0,this._y=0,this._z=0,this._w=1;else e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e;return this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let{_x:n,_y:i,_z:s,_w:r}=e,o=t._x,a=t._y,l=t._z,c=t._w;return this._x=n*c+r*o+i*l-s*a,this._y=i*c+r*a+s*o-n*l,this._z=s*c+r*l+n*a-i*o,this._w=r*c-n*o-i*a-s*l,this._onChangeCallback(),this}slerp(e,t){let{_x:n,_y:i,_z:s,_w:r}=e,o=this.dot(e);if(o<0)n=-n,i=-i,s=-s,r=-r,o=-o;let a=1-t;if(o<0.9995){let l=Math.acos(o),c=Math.sin(l);a=Math.sin(a*l)/c,t=Math.sin(t*l)/c,this._x=this._x*a+n*t,this._y=this._y*a+i*t,this._z=this._z*a+s*t,this._w=this._w*a+r*t,this._onChangeCallback()}else this._x=this._x*a+n*t,this._y=this._y*a+i*t,this._z=this._z*a+s*t,this._w=this._w*a+r*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){if(n===void 0)n=this.z;return this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(id.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(id.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=e.elements,r=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,s=e.x,r=e.y,o=e.z,a=e.w,l=2*(r*i-o*n),c=2*(o*t-s*i),h=2*(s*n-r*t);return this.x=t+a*l+r*h-o*c,this.y=n+a*c+o*l-s*h,this.z=i+a*h+s*c-r*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let{x:n,y:i,z:s}=e,r=t.x,o=t.y,a=t.z;return this.x=i*a-s*o,this.y=s*r-n*a,this.z=n*o-i*r,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return lc.copy(this).projectOnVector(e),this.sub(lc)}reflect(e){return this.sub(lc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var lc=new I,id=new wt;class st{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,s,r,o,a,l){if(this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0)this.set(e,t,n,i,s,r,o,a,l)}set(e,t,n,i,s,r,o,a,l){let c=this.elements;return c[0]=e,c[1]=i,c[2]=o,c[3]=t,c[4]=s,c[5]=a,c[6]=n,c[7]=r,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[3],a=n[6],l=n[1],c=n[4],h=n[7],u=n[2],d=n[5],f=n[8],_=i[0],x=i[3],p=i[6],g=i[1],v=i[4],b=i[7],S=i[2],E=i[5],M=i[8];return s[0]=r*_+o*g+a*S,s[3]=r*x+o*v+a*E,s[6]=r*p+o*b+a*M,s[1]=l*_+c*g+h*S,s[4]=l*x+c*v+h*E,s[7]=l*p+c*b+h*M,s[2]=u*_+d*g+f*S,s[5]=u*x+d*v+f*E,s[8]=u*p+d*b+f*M,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],a=e[6],l=e[7],c=e[8];return t*r*c-t*o*l-n*s*c+n*o*a+i*s*l-i*r*a}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],a=e[6],l=e[7],c=e[8],h=c*r-o*l,u=o*a-c*s,d=l*s-r*a,f=t*h+n*u+i*d;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/f;return e[0]=h*_,e[1]=(i*l-c*n)*_,e[2]=(o*n-i*r)*_,e[3]=u*_,e[4]=(c*t-i*a)*_,e[5]=(i*s-o*t)*_,e[6]=d*_,e[7]=(n*a-l*t)*_,e[8]=(r*t-n*s)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,r,o){let a=Math.cos(s),l=Math.sin(s);return this.set(n*a,n*l,-n*(a*r+l*o)+r+e,-i*l,i*a,-i*(-l*r+a*o)+o+t,0,0,1),this}scale(e,t){return ii("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(cc.makeScale(e,t)),this}rotate(e){return ii("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(cc.makeRotation(-e)),this}translate(e,t){return ii("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(cc.makeTranslation(e,t)),this}makeTranslation(e,t){if(e.isVector2)this.set(1,0,e.x,0,1,e.y,0,0,1);else this.set(1,0,e,0,1,t,0,0,1);return this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}var cc=new st,sd=new st().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),rd=new st().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function U0(){let e={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(s,r,o){if(this.enabled===!1||r===o||!r||!o)return s;if(this.spaces[r].transfer==="srgb")s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b);if(this.spaces[r].primaries!==this.spaces[o].primaries)s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ);if(this.spaces[o].transfer==="srgb")s.r=Lr(s.r),s.g=Lr(s.g),s.b=Lr(s.b);return s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){if(s==="")return"linear";return this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[0.64,0.33,0.3,0.6,0.15,0.06],n=[0.2126,0.7152,0.0722],i=[0.3127,0.329];return e.define({["srgb-linear"]:{primaries:t,whitePoint:i,transfer:"linear",toXYZ:sd,fromXYZ:rd,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:t,whitePoint:i,transfer:"srgb",toXYZ:sd,fromXYZ:rd,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),e}var pt=U0();function ns(e){return e<0.04045?e*0.0773993808:Math.pow(e*0.9478672986+0.0521327014,2.4)}function Lr(e){return e<0.0031308?e*12.92:1.055*Math.pow(e,0.41666)-0.055}var xr;class Wh{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src))return e.src;if(typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{if(xr===void 0)xr=Dr("canvas");xr.width=e.width,xr.height=e.height;let i=xr.getContext("2d");if(e instanceof ImageData)i.putImageData(e,0,0);else i.drawImage(e,0,0,e.width,e.height);n=xr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Dr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=ns(s[r]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)if(t instanceof Uint8Array||t instanceof Uint8ClampedArray)t[n]=Math.floor(ns(t[n]/255)*255);else t[n]=ns(t[n]);return{data:t,width:e.width,height:e.height}}else return $e("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}var F0=0;class Xo{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:F0++}),this.uuid=Ui(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;if(typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement)e.set(t.videoWidth,t.videoHeight,0);else if(typeof VideoFrame<"u"&&t instanceof VideoFrame)e.set(t.displayWidth,t.displayHeight,0);else if(t!==null)e.set(t.width||0,t.height||0,t.depth||0);else e.set(0,0,0);return e}set needsUpdate(e){if(e===!0)this.version++}toJSON(e){let t=e===void 0||typeof e==="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)if(i[r].isDataTexture)s.push(hc(i[r].image));else s.push(hc(i[r]))}else s=hc(i);n.url=s}if(!t)e.images[this.uuid]=n;return n}}function hc(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap)return Wh.getDataURL(e);else if(e.data)return{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name};else return $e("Texture: Unable to serialize Texture."),{}}var O0=0,uc=new I;class ln extends Ni{constructor(e=ln.DEFAULT_IMAGE,t=ln.DEFAULT_MAPPING,n=1001,i=1001,s=1006,r=1008,o=1023,a=1009,l=ln.DEFAULT_ANISOTROPY,c=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:O0++}),this.uuid=Ui(),this.name="",this.source=new Xo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=a,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=e&&e.depth&&e.depth>1?!0:!1,this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(uc).x}get height(){return this.source.getSize(uc).y}get depth(){return this.source.getSize(uc).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){$e(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){$e(`Texture.setValues(): property '${t}' does not exist.`);continue}if(i&&n&&(i.isVector2&&n.isVector2))i.copy(n);else if(i&&n&&(i.isVector3&&n.isVector3))i.copy(n);else if(i&&n&&(i.isMatrix3&&n.isMatrix3))i.copy(n);else this[t]=n}}toJSON(e){let t=e===void 0||typeof e==="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)n.userData=this.userData;if(!t)e.textures[this.uuid]=n;return n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1000:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(e.x)%2)===1)e.x=Math.ceil(e.x)-e.x;else e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1000:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(e.y)%2)===1)e.y=Math.ceil(e.y)-e.y;else e.y=e.y-Math.floor(e.y);break}if(this.flipY)e.y=1-e.y;return e}set needsUpdate(e){if(e===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(e){if(e===!0)this.pmremVersion++}}ln.DEFAULT_IMAGE=null;ln.DEFAULT_MAPPING=300;ln.DEFAULT_ANISOTROPY=1;class bt{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,s=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*t+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*t+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*t+r[7]*n+r[11]*i+r[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=ht(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);if(n<0.0001)this.x=1,this.y=0,this.z=0;else this.x=e.x/n,this.y=e.y/n,this.z=e.z/n;return this}setAxisAngleFromRotationMatrix(e){let t,n,i,s,r=0.01,o=0.1,a=e.elements,l=a[0],c=a[4],h=a[8],u=a[1],d=a[5],f=a[9],_=a[2],x=a[6],p=a[10];if(Math.abs(c-u)<0.01&&Math.abs(h-_)<0.01&&Math.abs(f-x)<0.01){if(Math.abs(c+u)<0.1&&Math.abs(h+_)<0.1&&Math.abs(f+x)<0.1&&Math.abs(l+d+p-3)<0.1)return this.set(1,0,0,0),this;t=Math.PI;let v=(l+1)/2,b=(d+1)/2,S=(p+1)/2,E=(c+u)/4,M=(h+_)/4,m=(f+x)/4;if(v>b&&v>S)if(v<0.01)n=0,i=0.707106781,s=0.707106781;else n=Math.sqrt(v),i=E/n,s=M/n;else if(b>S)if(b<0.01)n=0.707106781,i=0,s=0.707106781;else i=Math.sqrt(b),n=E/i,s=m/i;else if(S<0.01)n=0.707106781,i=0.707106781,s=0;else s=Math.sqrt(S),n=M/s,i=m/s;return this.set(n,i,s,t),this}let g=Math.sqrt((x-f)*(x-f)+(h-_)*(h-_)+(u-c)*(u-c));if(Math.abs(g)<0.001)g=1;return this.x=(x-f)/g,this.y=(h-_)/g,this.z=(u-c)/g,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this.w=ht(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this.w=ht(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Xh extends Ni{constructor(e=1,t=1,n={}){super();n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new bt(0,0,e,t),this.scissorTest=!1,this.viewport=new bt(0,0,e,t),this.textures=[];let i=n.count;for(let s=0;s<i;s++)this.textures[s]=new ln({width:e,height:t,depth:n.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(e.mapping!==void 0)t.mapping=e.mapping;if(e.wrapS!==void 0)t.wrapS=e.wrapS;if(e.wrapT!==void 0)t.wrapT=e.wrapT;if(e.wrapR!==void 0)t.wrapR=e.wrapR;if(e.magFilter!==void 0)t.magFilter=e.magFilter;if(e.minFilter!==void 0)t.minFilter=e.minFilter;if(e.format!==void 0)t.format=e.format;if(e.type!==void 0)t.type=e.type;if(e.anisotropy!==void 0)t.anisotropy=e.anisotropy;if(e.colorSpace!==void 0)t.colorSpace=e.colorSpace;if(e.flipY!==void 0)t.flipY=e.flipY;if(e.generateMipmaps!==void 0)t.generateMipmaps=e.generateMipmaps;if(e.mipmapsAutoUpdate!==void 0)t.mipmapsAutoUpdate=e.mipmapsAutoUpdate;if(e.internalFormat!==void 0)t.internalFormat=e.internalFormat;for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){if(this._depthTexture!==null&&this._depthTexture.renderTarget===this)this._depthTexture.renderTarget=null;if(e!==null&&e.renderTarget===null)e.renderTarget=this;this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++){let o=this.textures[s],a=o.images?o.images[0]:o.image;if(a.width=e,a.height=t,a.depth=n,o.isData3DTexture!==!0)o.isArrayTexture=a.depth>1}let i=this._depthTexture;if(this.textures.length===0&&i!==null&&i.renderTarget===this)i.image.width=e,i.image.height=t,i.image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new Xo(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class oi extends Xh{constructor(e=1,t=1,n={}){super(e,t,n);this.isWebGLRenderTarget=!0}}class xl extends ln{constructor(e=null,t=1,n=1,i=1){super(null);this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class qh extends ln{constructor(e=null,t=1,n=1,i=1){super(null);this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}}class Ee{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,s,r,o,a,l,c,h,u,d,f,_,x){if(this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0)this.set(e,t,n,i,s,r,o,a,l,c,h,u,d,f,_,x)}set(e,t,n,i,s,r,o,a,l,c,h,u,d,f,_,x){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=s,p[5]=r,p[9]=o,p[13]=a,p[2]=l,p[6]=c,p[10]=h,p[14]=u,p[3]=d,p[7]=f,p[11]=_,p[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ee().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){if(this.determinantAffine()===0)return e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this;return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/yr.setFromMatrixColumn(e,0).length(),s=1/yr.setFromMatrixColumn(e,1).length(),r=1/yr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,s=e.z,r=Math.cos(n),o=Math.sin(n),a=Math.cos(i),l=Math.sin(i),c=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){let u=r*c,d=r*h,f=o*c,_=o*h;t[0]=a*c,t[4]=-a*h,t[8]=l,t[1]=d+f*l,t[5]=u-_*l,t[9]=-o*a,t[2]=_-u*l,t[6]=f+d*l,t[10]=r*a}else if(e.order==="YXZ"){let u=a*c,d=a*h,f=l*c,_=l*h;t[0]=u+_*o,t[4]=f*o-d,t[8]=r*l,t[1]=r*h,t[5]=r*c,t[9]=-o,t[2]=d*o-f,t[6]=_+u*o,t[10]=r*a}else if(e.order==="ZXY"){let u=a*c,d=a*h,f=l*c,_=l*h;t[0]=u-_*o,t[4]=-r*h,t[8]=f+d*o,t[1]=d+f*o,t[5]=r*c,t[9]=_-u*o,t[2]=-r*l,t[6]=o,t[10]=r*a}else if(e.order==="ZYX"){let u=r*c,d=r*h,f=o*c,_=o*h;t[0]=a*c,t[4]=f*l-d,t[8]=u*l+_,t[1]=a*h,t[5]=_*l+u,t[9]=d*l-f,t[2]=-l,t[6]=o*a,t[10]=r*a}else if(e.order==="YZX"){let u=r*a,d=r*l,f=o*a,_=o*l;t[0]=a*c,t[4]=_-u*h,t[8]=f*h+d,t[1]=h,t[5]=r*c,t[9]=-o*c,t[2]=-l*c,t[6]=d*h+f,t[10]=u-_*h}else if(e.order==="XZY"){let u=r*a,d=r*l,f=o*a,_=o*l;t[0]=a*c,t[4]=-h,t[8]=l*c,t[1]=u*h+_,t[5]=r*c,t[9]=d*h-f,t[2]=f*h-d,t[6]=o*c,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(B0,e,z0)}lookAt(e,t,n){let i=this.elements;if(Hn.subVectors(e,t),Hn.lengthSq()===0)Hn.z=1;if(Hn.normalize(),_s.crossVectors(n,Hn),_s.lengthSq()===0){if(Math.abs(n.z)===1)Hn.x+=0.0001;else Hn.z+=0.0001;Hn.normalize(),_s.crossVectors(n,Hn)}return _s.normalize(),Aa.crossVectors(Hn,_s),i[0]=_s.x,i[4]=Aa.x,i[8]=Hn.x,i[1]=_s.y,i[5]=Aa.y,i[9]=Hn.y,i[2]=_s.z,i[6]=Aa.z,i[10]=Hn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,s=this.elements,r=n[0],o=n[4],a=n[8],l=n[12],c=n[1],h=n[5],u=n[9],d=n[13],f=n[2],_=n[6],x=n[10],p=n[14],g=n[3],v=n[7],b=n[11],S=n[15],E=i[0],M=i[4],m=i[8],y=i[12],R=i[1],C=i[5],A=i[9],F=i[13],N=i[2],D=i[6],G=i[10],B=i[14],O=i[3],Z=i[7],V=i[11],re=i[15];return s[0]=r*E+o*R+a*N+l*O,s[4]=r*M+o*C+a*D+l*Z,s[8]=r*m+o*A+a*G+l*V,s[12]=r*y+o*F+a*B+l*re,s[1]=c*E+h*R+u*N+d*O,s[5]=c*M+h*C+u*D+d*Z,s[9]=c*m+h*A+u*G+d*V,s[13]=c*y+h*F+u*B+d*re,s[2]=f*E+_*R+x*N+p*O,s[6]=f*M+_*C+x*D+p*Z,s[10]=f*m+_*A+x*G+p*V,s[14]=f*y+_*F+x*B+p*re,s[3]=g*E+v*R+b*N+S*O,s[7]=g*M+v*C+b*D+S*Z,s[11]=g*m+v*A+b*G+S*V,s[15]=g*y+v*F+b*B+S*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],r=e[1],o=e[5],a=e[9],l=e[13],c=e[2],h=e[6],u=e[10],d=e[14],f=e[3],_=e[7],x=e[11],p=e[15],g=a*d-l*u,v=o*d-l*h,b=o*u-a*h,S=r*d-l*c,E=r*u-a*c,M=r*h-o*c;return t*(_*g-x*v+p*b)-n*(f*g-x*S+p*E)+i*(f*v-_*S+p*M)-s*(f*b-_*E+x*M)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],s=e[1],r=e[5],o=e[9],a=e[2],l=e[6],c=e[10];return t*(r*c-o*l)-n*(s*c-o*a)+i*(s*l-r*a)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;if(e.isVector3)i[12]=e.x,i[13]=e.y,i[14]=e.z;else i[12]=e,i[13]=t,i[14]=n;return this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],r=e[4],o=e[5],a=e[6],l=e[7],c=e[8],h=e[9],u=e[10],d=e[11],f=e[12],_=e[13],x=e[14],p=e[15],g=t*o-n*r,v=t*a-i*r,b=t*l-s*r,S=n*a-i*o,E=n*l-s*o,M=i*l-s*a,m=c*_-h*f,y=c*x-u*f,R=c*p-d*f,C=h*x-u*_,A=h*p-d*_,F=u*p-d*x,N=g*F-v*A+b*C+S*R-E*y+M*m;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/N;return e[0]=(o*F-a*A+l*C)*D,e[1]=(i*A-n*F-s*C)*D,e[2]=(_*M-x*E+p*S)*D,e[3]=(u*E-h*M-d*S)*D,e[4]=(a*R-r*F-l*y)*D,e[5]=(t*F-i*R+s*y)*D,e[6]=(x*b-f*M-p*v)*D,e[7]=(c*M-u*b+d*v)*D,e[8]=(r*A-o*R+l*m)*D,e[9]=(n*R-t*A-s*m)*D,e[10]=(f*E-_*b+p*g)*D,e[11]=(h*b-c*E-d*g)*D,e[12]=(o*y-r*C-a*m)*D,e[13]=(t*C-n*y+i*m)*D,e[14]=(_*v-f*S-x*g)*D,e[15]=(c*S-h*v+u*g)*D,this}scale(e){let t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){if(e.isVector3)this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1);else this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1);return this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),s=1-n,r=e.x,o=e.y,a=e.z,l=s*r,c=s*o;return this.set(l*r+n,l*o-i*a,l*a+i*o,0,l*o+i*a,c*o+n,c*a-i*r,0,l*a-i*o,c*a+i*r,s*a*a+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,r){return this.set(1,n,s,0,e,1,r,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,s=t._x,r=t._y,o=t._z,a=t._w,l=s+s,c=r+r,h=o+o,u=s*l,d=s*c,f=s*h,_=r*c,x=r*h,p=o*h,g=a*l,v=a*c,b=a*h,S=n.x,E=n.y,M=n.z;return i[0]=(1-(_+p))*S,i[1]=(d+b)*S,i[2]=(f-v)*S,i[3]=0,i[4]=(d-b)*E,i[5]=(1-(u+p))*E,i[6]=(x+g)*E,i[7]=0,i[8]=(f+v)*M,i[9]=(x-g)*M,i[10]=(1-(u+_))*M,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let s=this.determinantAffine();if(s===0)return n.set(1,1,1),t.identity(),this;let r=yr.set(i[0],i[1],i[2]).length(),o=yr.set(i[4],i[5],i[6]).length(),a=yr.set(i[8],i[9],i[10]).length();if(s<0)r=-r;mi.copy(this);let l=1/r,c=1/o,h=1/a;return mi.elements[0]*=l,mi.elements[1]*=l,mi.elements[2]*=l,mi.elements[4]*=c,mi.elements[5]*=c,mi.elements[6]*=c,mi.elements[8]*=h,mi.elements[9]*=h,mi.elements[10]*=h,t.setFromRotationMatrix(mi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,i,s,r,o=2000,a=!1){let l=this.elements,c=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i),f,_;if(a)f=s/(r-s),_=r*s/(r-s);else if(o===2000)f=-(r+s)/(r-s),_=-2*r*s/(r-s);else if(o===2001)f=-r/(r-s),_=-r*s/(r-s);else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,r,o=2000,a=!1){let l=this.elements,c=2/(t-e),h=2/(n-i),u=-(t+e)/(t-e),d=-(n+i)/(n-i),f,_;if(a)f=1/(r-s),_=r/(r-s);else if(o===2000)f=-2/(r-s),_=-(r+s)/(r-s);else if(o===2001)f=-1/(r-s),_=-s/(r-s);else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=f,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}var yr=new I,mi=new Ee,B0=new I(0,0,0),z0=new I(1,1,1),_s=new I,Aa=new I,Hn=new I,od=new Ee,ad=new wt;class si{constructor(e=0,t=0,n=0,i=si.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,s=i[0],r=i[4],o=i[8],a=i[1],l=i[5],c=i[9],h=i[2],u=i[6],d=i[10];switch(t){case"XYZ":if(this._y=Math.asin(ht(o,-1,1)),Math.abs(o)<0.9999999)this._x=Math.atan2(-c,d),this._z=Math.atan2(-r,s);else this._x=Math.atan2(u,l),this._z=0;break;case"YXZ":if(this._x=Math.asin(-ht(c,-1,1)),Math.abs(c)<0.9999999)this._y=Math.atan2(o,d),this._z=Math.atan2(a,l);else this._y=Math.atan2(-h,s),this._z=0;break;case"ZXY":if(this._x=Math.asin(ht(u,-1,1)),Math.abs(u)<0.9999999)this._y=Math.atan2(-h,d),this._z=Math.atan2(-r,l);else this._y=0,this._z=Math.atan2(a,s);break;case"ZYX":if(this._y=Math.asin(-ht(h,-1,1)),Math.abs(h)<0.9999999)this._x=Math.atan2(u,d),this._z=Math.atan2(a,s);else this._x=0,this._z=Math.atan2(-r,l);break;case"YZX":if(this._z=Math.asin(ht(a,-1,1)),Math.abs(a)<0.9999999)this._x=Math.atan2(-c,l),this._y=Math.atan2(-h,s);else this._x=0,this._y=Math.atan2(o,d);break;case"XZY":if(this._z=Math.asin(-ht(r,-1,1)),Math.abs(r)<0.9999999)this._x=Math.atan2(u,l),this._y=Math.atan2(o,s);else this._x=Math.atan2(-c,d),this._y=0;break;default:$e("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}if(this._order=t,n===!0)this._onChangeCallback();return this}setFromQuaternion(e,t,n){return od.makeRotationFromQuaternion(e),this.setFromRotationMatrix(od,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ad.setFromEuler(this),this.setFromQuaternion(ad,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){if(this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0)this._order=e[3];return this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}si.DEFAULT_ORDER="XYZ";class qo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}var k0=0,ld=new I,vr=new wt,Yi=new Ee,Ra=new I,vo=new I,H0=new I,G0=new wt,cd=new I(1,0,0),hd=new I(0,1,0),ud=new I(0,0,1),dd={type:"added"},V0={type:"removed"},Mr={type:"childadded",child:null},dc={type:"childremoved",child:null},fc=!0,pc=!0;class Xt extends Ni{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:k0++}),this.uuid=Ui(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Xt.DEFAULT_UP.clone();let e=new I,t=new si,n=new wt,i=new I(1,1,1);function s(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ee},normalMatrix:{value:new st}}),this.matrix=new Ee,this.matrixWorld=new Ee,this.matrixAutoUpdate=fc,this.matrixWorldAutoUpdate=pc,this.matrixWorldNeedsUpdate=!1,this.layers=new qo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null)this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.multiply(vr),this}rotateOnWorldAxis(e,t){return vr.setFromAxisAngle(e,t),this.quaternion.premultiply(vr),this}rotateX(e){return this.rotateOnAxis(cd,e)}rotateY(e){return this.rotateOnAxis(hd,e)}rotateZ(e){return this.rotateOnAxis(ud,e)}translateOnAxis(e,t){return ld.copy(e).applyQuaternion(this.quaternion),this.position.add(ld.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(cd,e)}translateY(e){return this.translateOnAxis(hd,e)}translateZ(e){return this.translateOnAxis(ud,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Yi.copy(this.matrixWorld).invert())}lookAt(e,t,n){if(e.isVector3)Ra.copy(e);else Ra.set(e,t,n);let i=this.parent;if(this.updateWorldMatrix(!0,!1),vo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)Yi.lookAt(vo,Ra,this.up);else Yi.lookAt(Ra,vo,this.up);if(this.quaternion.setFromRotationMatrix(Yi),i)Yi.extractRotation(i.matrixWorld),vr.setFromRotationMatrix(Yi),this.quaternion.premultiply(vr.invert())}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}if(e===this)return tt("Object3D.add: object can't be added as a child of itself.",e),this;if(e&&e.isObject3D)e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(dd),Mr.child=e,this.dispatchEvent(Mr),Mr.child=null;else tt("Object3D.add: object not an instance of THREE.Object3D.",e);return this}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);if(t!==-1)e.parent=null,this.children.splice(t,1),e.dispatchEvent(V0),dc.child=e,this.dispatchEvent(dc),dc.child=null;return this}removeFromParent(){let e=this.parent;if(e!==null)e.remove(this);return this}clear(){return this.remove(...this.children)}attach(e){if(this.updateWorldMatrix(!0,!1),Yi.copy(this.matrixWorld).invert(),e.parent!==null)e.parent.updateWorldMatrix(!0,!1),Yi.multiply(e.parent.matrixWorld);return e.applyMatrix4(Yi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(dd),Mr.child=e,this.dispatchEvent(Mr),Mr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}return}getObjectsByProperty(e,t,n=[]){if(this[e]===t)n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,e,H0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,G0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;if(t!==null)e(t),t.traverseAncestors(e)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let{x:t,y:n,z:i}=e,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*n-s[8]*i,s[13]+=n-s[1]*t-s[5]*n-s[9]*i,s[14]+=i-s[2]*t-s[6]*n-s[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||e){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,e=!0}let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null){if(i.updateWorldMatrix(!0,!1)===!0)n=!0}if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||n){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,n=!0}if(t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==="string",n={};if(t)e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let i={};if(i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0)i.userData=this.userData;if(i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null)i.pivot=this.pivot.toArray();if(this.morphTargetDictionary!==void 0)i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary);if(this.morphTargetInfluences!==void 0)i.morphTargetInfluences=this.morphTargetInfluences.slice();if(this.isMesh)i.count=this.count;if(this.isInstancedMesh){if(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)i.instanceColor=this.instanceColor.toJSON();if(this.morphTexture!==null)i.morphTexture=this.morphTexture.toJSON(e)}if(this.isBatchedMesh){if(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map((o)=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map((o)=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null)i.colorsTexture=this._colorsTexture.toJSON(e);if(this.boundingSphere!==null)i.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)i.boundingBox=this.boundingBox.toJSON()}function s(o,a){if(o[a.uuid]===void 0)o[a.uuid]=a.toJSON(e);return a.uuid}if(this.isScene){if(this.background){if(this.background.isColor)i.background=this.background.toJSON();else if(this.background.isTexture)i.background=this.background.toJSON(e).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)i.environment=this.environment.toJSON(e).uuid}else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let a=o.shapes;if(Array.isArray(a))for(let l=0,c=a.length;l<c;l++){let h=a[l];s(e.shapes,h)}else s(e.shapes,a)}}if(this.isSkinnedMesh){if(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let a=0,l=this.material.length;a<l;a++)o.push(s(e.materials,this.material[a]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let a=this.animations[o];i.animations.push(s(e.animations,a))}}if(t){let o=r(e.geometries),a=r(e.materials),l=r(e.textures),c=r(e.images),h=r(e.shapes),u=r(e.skeletons),d=r(e.animations),f=r(e.nodes);if(o.length>0)n.geometries=o;if(a.length>0)n.materials=a;if(l.length>0)n.textures=l;if(c.length>0)n.images=c;if(h.length>0)n.shapes=h;if(u.length>0)n.skeletons=u;if(d.length>0)n.animations=d;if(f.length>0)n.nodes=f}return n.object=i,n;function r(o){let a=[];for(let l in o){let c=o[l];delete c.metadata,a.push(c)}return a}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ii('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),fc}static set DEFAULT_MATRIX_AUTO_UPDATE(e){ii('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),fc=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ii('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),pc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){ii('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),pc=e}}Xt.DEFAULT_UP=new I(0,1,0);class Wt extends Xt{constructor(){super();this.isGroup=!0,this.type="Group"}}var W0={type:"move"};class $o{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new Wt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new Wt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new Wt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1;return this._grip}dispatchEvent(e){if(this._targetRay!==null)this._targetRay.dispatchEvent(e);if(this._grip!==null)this._grip.dispatchEvent(e);if(this._hand!==null)this._hand.dispatchEvent(e);return this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){if(this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(e,t,n){let i=null,s=null,r=null,o=this._targetRay,a=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){r=!0;for(let _ of e.hand.values()){let x=t.getJointPose(_,n),p=this._getHandJoint(l,_);if(x!==null)p.matrix.fromArray(x.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=x.radius;p.visible=x!==null}let c=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=c.position.distanceTo(h.position),d=0.02,f=0.005;if(l.inputState.pinching&&u>d+f)l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this});else if(!l.inputState.pinching&&u<=d-f)l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this})}else if(a!==null&&e.gripSpace){if(s=t.getPose(e.gripSpace,n),s!==null){if(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity)a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity);else a.hasLinearVelocity=!1;if(s.angularVelocity)a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity);else a.hasAngularVelocity=!1;if(a.eventsEnabled)a.dispatchEvent({type:"gripUpdated",data:e,target:this})}}if(o!==null){if(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null)i=s;if(i!==null){if(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity)o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity);else o.hasLinearVelocity=!1;if(i.angularVelocity)o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity);else o.hasAngularVelocity=!1;this.dispatchEvent(W0)}}}if(o!==null)o.visible=i!==null;if(a!==null)a.visible=s!==null;if(l!==null)l.visible=r!==null;return this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Wt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}var Vf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gi={h:0,s:0,l:0},Vs={h:0,s:0,l:0};function mc(e,t,n){if(n<0)n+=1;if(n>1)n-=1;if(n<0.16666666666666666)return e+(t-e)*6*n;if(n<0.5)return t;if(n<0.6666666666666666)return e+(t-e)*6*(0.6666666666666666-n);return e}class Me{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;if(i&&i.isColor)this.copy(i);else if(typeof i==="number")this.setHex(i);else if(typeof i==="string")this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t="srgb"){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,pt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,pt.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=pt.workingColorSpace){if(e=Hh(e,1),t=ht(t,0,1),n=ht(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=0.5?n*(1+t):n+t-n*t,r=2*n-s;this.r=mc(r,s,e+0.3333333333333333),this.g=mc(r,s,e),this.b=mc(r,s,e-0.3333333333333333)}return pt.colorSpaceToWorking(this,i),this}setStyle(e,t="srgb"){function n(s){if(s===void 0)return;if(parseFloat(s)<1)$e("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:$e("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);else if(r===6)return this.setHex(parseInt(s,16),t);else $e("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t="srgb"){let n=Vf[e.toLowerCase()];if(n!==void 0)this.setHex(n,t);else $e("Color: Unknown color "+e);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ns(e.r),this.g=ns(e.g),this.b=ns(e.b),this}copyLinearToSRGB(e){return this.r=Lr(e.r),this.g=Lr(e.g),this.b=Lr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e="srgb"){return pt.workingToColorSpace(Rn.copy(this),e),Math.round(ht(Rn.r*255,0,255))*65536+Math.round(ht(Rn.g*255,0,255))*256+Math.round(ht(Rn.b*255,0,255))}getHexString(e="srgb"){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.workingToColorSpace(Rn.copy(this),t);let{r:n,g:i,b:s}=Rn,r=Math.max(n,i,s),o=Math.min(n,i,s),a,l,c=(o+r)/2;if(o===r)a=0,l=0;else{let h=r-o;switch(l=c<=0.5?h/(r+o):h/(2-r-o),r){case n:a=(i-s)/h+(i<s?6:0);break;case i:a=(s-n)/h+2;break;case s:a=(n-i)/h+4;break}a/=6}return e.h=a,e.s=l,e.l=c,e}getRGB(e,t=pt.workingColorSpace){return pt.workingToColorSpace(Rn.copy(this),t),e.r=Rn.r,e.g=Rn.g,e.b=Rn.b,e}getStyle(e="srgb"){pt.workingToColorSpace(Rn.copy(this),e);let{r:t,g:n,b:i}=Rn;if(e!=="srgb")return`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`;return`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(gi),this.setHSL(gi.h+e,gi.s+t,gi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){if(this.getHSL(gi),e.getHSL(Vs),gi.s===0)gi.h=Vs.h;if(Vs.s===0)Vs.h=gi.h;let n=Po(gi.h,Vs.h,t),i=Po(gi.s,Vs.s,t),s=Po(gi.l,Vs.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var Rn=new Me;Me.NAMES=Vf;class Hr extends Xt{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new si,this.environmentIntensity=1,this.environmentRotation=new si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);if(this.fog!==null)t.object.fog=this.fog.toJSON();return t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}}var _i=new I,Zi=new I,gc=new I,Ki=new I,Sr=new I,br=new I,fd=new I,_c=new I,xc=new I,yc=new I,vc=new bt,Mc=new bt,Sc=new bt;class es{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),_i.subVectors(e,t),i.cross(_i);let s=i.lengthSq();if(s>0)return i.multiplyScalar(1/Math.sqrt(s));return i.set(0,0,0)}static getBarycoord(e,t,n,i,s){_i.subVectors(i,t),Zi.subVectors(n,t),gc.subVectors(e,t);let r=_i.dot(_i),o=_i.dot(Zi),a=_i.dot(gc),l=Zi.dot(Zi),c=Zi.dot(gc),h=r*l-o*o;if(h===0)return s.set(0,0,0),null;let u=1/h,d=(l*a-o*c)*u,f=(r*c-o*a)*u;return s.set(1-d-f,f,d)}static containsPoint(e,t,n,i){if(this.getBarycoord(e,t,n,i,Ki)===null)return!1;return Ki.x>=0&&Ki.y>=0&&Ki.x+Ki.y<=1}static getInterpolation(e,t,n,i,s,r,o,a){if(this.getBarycoord(e,t,n,i,Ki)===null){if(a.x=0,a.y=0,"z"in a)a.z=0;if("w"in a)a.w=0;return null}return a.setScalar(0),a.addScaledVector(s,Ki.x),a.addScaledVector(r,Ki.y),a.addScaledVector(o,Ki.z),a}static getInterpolatedAttribute(e,t,n,i,s,r){return vc.setScalar(0),Mc.setScalar(0),Sc.setScalar(0),vc.fromBufferAttribute(e,t),Mc.fromBufferAttribute(e,n),Sc.fromBufferAttribute(e,i),r.setScalar(0),r.addScaledVector(vc,s.x),r.addScaledVector(Mc,s.y),r.addScaledVector(Sc,s.z),r}static isFrontFacing(e,t,n,i){return _i.subVectors(n,t),Zi.subVectors(e,t),_i.cross(Zi).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return _i.subVectors(this.c,this.b),Zi.subVectors(this.a,this.b),_i.cross(Zi).length()*0.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(e){return es.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return es.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return es.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return es.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return es.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,s=this.c,r,o;Sr.subVectors(i,n),br.subVectors(s,n),_c.subVectors(e,n);let a=Sr.dot(_c),l=br.dot(_c);if(a<=0&&l<=0)return t.copy(n);xc.subVectors(e,i);let c=Sr.dot(xc),h=br.dot(xc);if(c>=0&&h<=c)return t.copy(i);let u=a*h-c*l;if(u<=0&&a>=0&&c<=0&&a-c>0)return r=a/(a-c),t.copy(n).addScaledVector(Sr,r);yc.subVectors(e,s);let d=Sr.dot(yc),f=br.dot(yc);if(f>=0&&d<=f)return t.copy(s);let _=d*l-a*f;if(_<=0&&l>=0&&f<=0)return o=l/(l-f),t.copy(n).addScaledVector(br,o);let x=c*f-d*h;if(x<=0&&h-c>=0&&d-f>=0)return fd.subVectors(s,i),o=(h-c)/(h-c+(d-f)),t.copy(i).addScaledVector(fd,o);let p=1/(x+_+u);return r=_*p,o=u*p,t.copy(n).addScaledVector(Sr,r).addScaledVector(br,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}class ai{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(xi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(xi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=xi.copy(t).multiplyScalar(0.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let r=0,o=s.count;r<o;r++){if(e.isMesh===!0)e.getVertexPosition(r,xi);else xi.fromBufferAttribute(s,r);xi.applyMatrix4(e.matrixWorld),this.expandByPoint(xi)}else{if(e.boundingBox!==void 0){if(e.boundingBox===null)e.computeBoundingBox();Ca.copy(e.boundingBox)}else{if(n.boundingBox===null)n.computeBoundingBox();Ca.copy(n.boundingBox)}Ca.applyMatrix4(e.matrixWorld),this.union(Ca)}}let i=e.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){if(e.isEmpty())return!1;return this.clampPoint(e.center,xi),xi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;if(e.normal.x>0)t=e.normal.x*this.min.x,n=e.normal.x*this.max.x;else t=e.normal.x*this.max.x,n=e.normal.x*this.min.x;if(e.normal.y>0)t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y;else t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y;if(e.normal.z>0)t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z;else t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z;return t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;if(this.getCenter(Mo),Ia.subVectors(this.max,Mo),wr.subVectors(e.a,Mo),Tr.subVectors(e.b,Mo),Er.subVectors(e.c,Mo),!bc(X0,wr,Tr,Er,Ia))return!1;xs.subVectors(Tr,wr),ys.subVectors(Er,Tr),Ws.subVectors(wr,Er);let t=[0,-xs.z,xs.y,0,-ys.z,ys.y,0,-Ws.z,Ws.y,xs.z,0,-xs.x,ys.z,0,-ys.x,Ws.z,0,-Ws.x,-xs.y,xs.x,0,-ys.y,ys.x,0,-Ws.y,Ws.x,0];if(!bc(t,wr,Tr,Er,Ia))return!1;return Pa.crossVectors(xs,ys),t=[Pa.x,Pa.y,Pa.z],bc(t,wr,Tr,Er,Ia)}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,xi).distanceTo(e)}getBoundingSphere(e){if(this.isEmpty())e.makeEmpty();else this.getCenter(e.center),e.radius=this.getSize(xi).length()*0.5;return e}intersect(e){if(this.min.max(e.min),this.max.min(e.max),this.isEmpty())this.makeEmpty();return this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){if(this.isEmpty())return this;return ji[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ji[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ji[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ji[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ji[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ji[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ji[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ji[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ji),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}var ji=[new I,new I,new I,new I,new I,new I,new I,new I],xi=new I,Ca=new ai,wr=new I,Tr=new I,Er=new I,xs=new I,ys=new I,Ws=new I,Mo=new I,Ia=new I,Pa=new I,Xs=new I,X0=[1,0,0,0,1,0,0,0,1];function bc(e,t,n,i,s){for(let r=0,o=e.length-3;r<=o;r+=3){Xs.fromArray(e,r);let a=s.x*Math.abs(Xs.x)+s.y*Math.abs(Xs.y)+s.z*Math.abs(Xs.z),l=t.dot(Xs),c=n.dot(Xs),h=i.dot(Xs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var hn=new I,La=new Te,q0=0;class mt extends Ni{constructor(e,t,n=!1){super();if(Array.isArray(e))throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:q0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0,this._normalizationScale=e!==void 0?_l(e):void 0}onUploadCallback(){}set needsUpdate(e){if(e===!0)this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)La.fromBufferAttribute(this,t),La.applyMatrix3(e),this.setXY(t,La.x,La.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix3(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];if(this.normalized)n=this._denormalize(n);return n}setComponent(e,t,n){if(this.normalized)n=this._normalize(n);return this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];if(this.normalized)t=this._denormalize(t);return t}setX(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];if(this.normalized)t=this._denormalize(t);return t}setY(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];if(this.normalized)t=this._denormalize(t);return t}setZ(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];if(this.normalized)t=this._denormalize(t);return t}setW(e,t){if(this.normalized)t=this._normalize(t);return this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n);return this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i);return this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){if(e*=this.itemSize,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s);return this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Gh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Vh(e,this.array)}}class Yo extends mt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Zo extends mt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class ot extends mt{constructor(e,t,n){super(new Float32Array(e),t,n)}}var $0=new ai,So=new I,wc=new I;class Wn{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;if(t!==void 0)n.copy(t);else $0.setFromPoints(e).getCenter(n);let i=0;for(let s=0,r=e.length;s<r;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);if(t.copy(e),n>this.radius*this.radius)t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center);return t}getBoundingBox(e){if(this.isEmpty())return e.makeEmpty(),e;return e.set(this.center,this.center),e.expandByScalar(this.radius),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;So.subVectors(e,this.center);let t=So.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*0.5;this.center.addScaledVector(So,i/n),this.radius+=i}return this}union(e){if(e.isEmpty())return this;if(this.isEmpty())return this.copy(e),this;if(this.center.equals(e.center)===!0)this.radius=Math.max(this.radius,e.radius);else wc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(So.copy(e.center).add(wc)),this.expandByPoint(So.copy(e.center).sub(wc));return this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}var Y0=0,ti=new Ee,Tc=new Xt,Ar=new I,Gn=new ai,bo=new ai,Ri=new I,Da=new I,Na=new I;class At extends Ni{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Y0++}),this.uuid=Ui(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){if(Array.isArray(e))this.index=new((_0(e))?Zo:Yo)(e,1);else this.index=e;return this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;if(t!==void 0)t.applyMatrix4(e),t.needsUpdate=!0;let n=this.attributes.normal;if(n!==void 0){let s=new st().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;if(i!==void 0)i.transformDirection(e),i.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this._transformed=!0,this}applyQuaternion(e){return ti.makeRotationFromQuaternion(e),this.applyMatrix4(ti),this}rotateX(e){return ti.makeRotationX(e),this.applyMatrix4(ti),this}rotateY(e){return ti.makeRotationY(e),this.applyMatrix4(ti),this}rotateZ(e){return ti.makeRotationZ(e),this.applyMatrix4(ti),this}translate(e,t,n){return ti.makeTranslation(e,t,n),this.applyMatrix4(ti),this}scale(e,t,n){return ti.makeScale(e,t,n),this.applyMatrix4(ti),this}lookAt(e){return Tc.lookAt(e),Tc.updateMatrix(),this.applyMatrix4(Tc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ar).negate(),this.translate(Ar.x,Ar.y,Ar.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,s=e.length;i<s;i++){let r=e[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ot(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let s=e[i];t.setXYZ(i,s.x,s.y,s.z||0)}if(e.length>t.count)$e("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");t.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new ai;let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let s=t[n];if(Gn.setFromBufferAttribute(s),this.morphTargetsRelative)Da.addVectors(this.boundingBox.min,Gn.min),Na.addVectors(this.boundingBox.max,Gn.max),this.boundingBox.expandByPoint(Da),this.boundingBox.expandByPoint(Na);else this.boundingBox.expandByPoint(Gn.min),this.boundingBox.expandByPoint(Gn.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))tt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new Wn;let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){tt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){let n=this.boundingSphere.center;if(Gn.setFromBufferAttribute(e),t)for(let s=0,r=t.length;s<r;s++){let o=t[s];if(bo.setFromBufferAttribute(o),this.morphTargetsRelative)Da.addVectors(Gn.min,bo.min),Na.addVectors(Gn.max,bo.max),Gn.expandByPoint(Da),Gn.expandByPoint(Na);else Gn.expandByPoint(bo.min),Gn.expandByPoint(bo.max)}Gn.getCenter(n);let i=0;for(let s=0,r=e.count;s<r;s++)Ri.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(Ri));if(t)for(let s=0,r=t.length;s<r;s++){let o=t[s],a=this.morphTargetsRelative;for(let l=0,c=o.count;l<c;l++){if(Ri.fromBufferAttribute(o,l),a)Ar.fromBufferAttribute(e,l),Ri.add(Ar);i=Math.max(i,n.distanceToSquared(Ri))}}if(this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius))tt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){tt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:n,normal:i,uv:s}=t,r=this.getAttribute("tangent");if(r===void 0||r.count!==n.count)r=new mt(new Float32Array(4*n.count),4),this.setAttribute("tangent",r);let o=[],a=[],l=new Uint8Array(n.count);for(let y=0;y<n.count;y++)o[y]=new I,a[y]=new I;let c=new I,h=new I,u=new I,d=new Te,f=new Te,_=new Te,x=new I,p=new I;function g(y,R,C){l[y]=l[R]=l[C]=1,c.fromBufferAttribute(n,y),h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,C),d.fromBufferAttribute(s,y),f.fromBufferAttribute(s,R),_.fromBufferAttribute(s,C),h.sub(c),u.sub(c),f.sub(d),_.sub(d);let A=1/(f.x*_.y-_.x*f.y);if(!isFinite(A))return;x.copy(h).multiplyScalar(_.y).addScaledVector(u,-f.y).multiplyScalar(A),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-_.x).multiplyScalar(A),o[y].add(x),o[R].add(x),o[C].add(x),a[y].add(p),a[R].add(p),a[C].add(p)}let v=this.groups;if(v.length===0)v=[{start:0,count:e.count}];for(let y=0,R=v.length;y<R;++y){let C=v[y],A=C.start,F=C.count;for(let N=A,D=Math.min(e.count,A+F);N<D;N+=3)g(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let b=new I,S=new I,E=new I,M=new I;function m(y){E.fromBufferAttribute(i,y),M.copy(E);let R=o[y];if(b.copy(R),b.sub(E.multiplyScalar(E.dot(R))).normalize(),b.lengthSq()===0){if(Math.abs(M.x)<0.9)b.set(1,0,0);else b.set(0,1,0);b.crossVectors(M,b).normalize()}S.crossVectors(M,R);let A=S.dot(a[y])<0?-1:1;r.setXYZW(y,b.x,b.y,b.z,A)}for(let y=0,R=n.count;y<R;++y)if(l[y])m(y);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new mt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new I,s=new I,r=new I,o=new I,a=new I,l=new I,c=new I,h=new I;if(e)for(let u=0,d=e.count;u<d;u+=3){let f=e.getX(u+0),_=e.getX(u+1),x=e.getX(u+2);i.fromBufferAttribute(t,f),s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,x),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),o.fromBufferAttribute(n,f),a.fromBufferAttribute(n,_),l.fromBufferAttribute(n,x),o.add(c),a.add(c),l.add(c),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z)}else for(let u=0,d=t.count;u<d;u+=3)i.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),r.fromBufferAttribute(t,u+2),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),n.setXYZ(u+0,c.x,c.y,c.z),n.setXYZ(u+1,c.x,c.y,c.z),n.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ri.fromBufferAttribute(e,t),Ri.normalize(),e.setXYZ(t,Ri.x,Ri.y,Ri.z)}toNonIndexed(){function e(o,a){let{array:l,itemSize:c,normalized:h}=o,u=new l.constructor(a.length*c),d=0,f=0;for(let _=0,x=a.length;_<x;_++){if(o.isInterleavedBufferAttribute)d=a[_]*o.data.stride+o.offset;else d=a[_]*c;for(let p=0;p<c;p++)u[f++]=l[d++]}return new mt(u,c,h)}if(this.index===null)return $e("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new At,n=this.index.array,i=this.attributes;for(let o in i){let a=i[o],l=e(a,n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let a=[],l=s[o];for(let c=0,h=l.length;c<h;c++){let u=l[c],d=e(u,n);a.push(d)}t.morphAttributes[o]=a}t.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,a=r.length;o<a;o++){let l=r[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0)e.userData=this.userData;if(this.parameters!==void 0&&this._transformed!==!0){let a=this.parameters;for(let l in a)if(a[l]!==void 0)e[l]=a[l];return e}e.data={attributes:{}};let t=this.index;if(t!==null)e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)};let n=this.attributes;for(let a in n){let l=n[a];e.data.attributes[a]=l.toJSON(e.data)}let i={},s=!1;for(let a in this.morphAttributes){let l=this.morphAttributes[a],c=[];for(let h=0,u=l.length;h<u;h++){let d=l[h];c.push(d.toJSON(e.data))}if(c.length>0)i[a]=c,s=!0}if(s)e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;if(r.length>0)e.data.groups=JSON.parse(JSON.stringify(r));let o=this.boundingSphere;if(o!==null)e.data.boundingSphere=o.toJSON();return e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;if(n!==null)this.setIndex(n.clone());let i=e.attributes;for(let l in i){let c=i[l];this.setAttribute(l,c.clone(t))}let s=e.morphAttributes;for(let l in s){let c=[],h=s[l];for(let u=0,d=h.length;u<d;u++)c.push(h[u].clone(t));this.morphAttributes[l]=c}this.morphTargetsRelative=e.morphTargetsRelative;let r=e.groups;for(let l=0,c=r.length;l<c;l++){let h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;if(o!==null)this.boundingBox=o.clone();let a=e.boundingSphere;if(a!==null)this.boundingSphere=a.clone();return this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ko{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=Ui()}onUploadCallback(){}set needsUpdate(e){if(e===!0)this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){if(e.arrayBuffers===void 0)e.arrayBuffers={};let t=pd(this.array);if(e.arrayBuffers[t]===void 0)e.arrayBuffers[t]=this.array.slice(0).buffer;let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){if(e.arrayBuffers===void 0)e.arrayBuffers={};let t=pd(this.array);if(e.arrayBuffers[t]===void 0)e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}}function pd(e){if(e.buffer._uuid===void 0)e.buffer._uuid=Ui();if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength)return e.buffer._uuid;return e.buffer._uuid+":"+e.byteOffset+":"+e.byteLength}var Fn=new I;class Gr{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?_l(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyMatrix4(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.applyNormalMatrix(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Fn.fromBufferAttribute(this,t),Fn.transformDirection(e),this.setXYZ(t,Fn.x,Fn.y,Fn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];if(this.normalized)n=this._denormalize(n);return n}setComponent(e,t,n){if(this.normalized)n=this._normalize(n);return this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){if(this.normalized)t=this._normalize(t);return this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];if(this.normalized)t=this._denormalize(t);return t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];if(this.normalized)t=this._denormalize(t);return t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];if(this.normalized)t=this._denormalize(t);return t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];if(this.normalized)t=this._denormalize(t);return t}setXY(e,t,n){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n);return this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i);return this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){if(e=e*this.data.stride+this.offset,this.normalized)t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),s=this._normalize(s);return this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){No("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new mt(new this.array.constructor(t),this.itemSize,this.normalized)}else{if(e.interleavedBuffers===void 0)e.interleavedBuffers={};if(e.interleavedBuffers[this.data.uuid]===void 0)e.interleavedBuffers[this.data.uuid]=this.data.clone(e);return new Gr(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(e){if(e===void 0){No("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else{if(e.interleavedBuffers===void 0)e.interleavedBuffers={};if(e.interleavedBuffers[this.data.uuid]===void 0)e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Gh(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Vh(e,this.data.array)}}var Ec=new I,Z0=new I,K0=new st;class ni{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Ec.subVectors(n,t).cross(Z0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Ec),s=this.normal.dot(i);if(s===0){if(this.distanceToPoint(e.start)===0)return t.copy(e.start);return null}let r=-(e.start.dot(this.normal)+this.constant)/s;if(n===!0&&(r<0||r>1))return null;return t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||K0.getNormalMatrix(e),i=this.coplanarPoint(Ec).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}}var j0=0;class On extends Ni{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:j0++}),this.uuid=Ui(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Me(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){if(this._alphaTest>0!==e>0)this.version++;this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e===void 0)return;for(let t in e){let n=e[t];if(n===void 0){$e(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){$e(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}if(i&&i.isColor)i.set(n);else if(i&&i.isVector2&&(n&&n.isVector2)||i&&i.isEuler&&(n&&n.isEuler)||i&&i.isVector3&&(n&&n.isVector3))i.copy(n);else this[t]=n}}toJSON(e){let t=e===void 0||typeof e==="string";if(t)e={textures:{},images:{}};let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if(n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor)n.color=this.color.getHex();if(this.roughness!==void 0)n.roughness=this.roughness;if(this.metalness!==void 0)n.metalness=this.metalness;if(this.sheen!==void 0)n.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)n.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)n.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)n.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0)n.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)n.specular=this.specular.getHex();if(this.specularIntensity!==void 0)n.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)n.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)n.shininess=this.shininess;if(this.clearcoat!==void 0)n.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)n.clearcoatRoughness=this.clearcoatRoughness;if(this.diffuseRoughness!==void 0)n.diffuseRoughness=this.diffuseRoughness;if(this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture)n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid;if(this.clearcoatMap&&this.clearcoatMap.isTexture)n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid;if(this.dispersion!==void 0)n.dispersion=this.dispersion;if(this.retroreflectivity!==void 0)n.retroreflectivity=this.retroreflectivity;if(this.iridescence!==void 0)n.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)n.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessMinimum!==void 0)n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum;if(this.iridescenceThicknessMaximum!==void 0)n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum;if(this.iridescenceMap&&this.iridescenceMap.isTexture)n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid;if(this.anisotropy!==void 0)n.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)n.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid;if(this.map&&this.map.isTexture)n.map=this.map.toJSON(e).uuid;if(this.matcap&&this.matcap.isTexture)n.matcap=this.matcap.toJSON(e).uuid;if(this.alphaMap&&this.alphaMap.isTexture)n.alphaMap=this.alphaMap.toJSON(e).uuid;if(this.lightMap&&this.lightMap.isTexture)n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)n.roughnessMap=this.roughnessMap.toJSON(e).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)n.metalnessMap=this.metalnessMap.toJSON(e).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)n.emissiveMap=this.emissiveMap.toJSON(e).uuid;if(this.specularMap&&this.specularMap.isTexture)n.specularMap=this.specularMap.toJSON(e).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)n.specularColorMap=this.specularColorMap.toJSON(e).uuid;if(this.envMap&&this.envMap.isTexture){if(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0)n.combine=this.combine}if(this.envMapRotation!==void 0)n.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)n.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)n.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)n.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)n.gradientMap=this.gradientMap.toJSON(e).uuid;if(this.transmission!==void 0)n.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)n.transmissionMap=this.transmissionMap.toJSON(e).uuid;if(this.thickness!==void 0)n.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)n.thicknessMap=this.thicknessMap.toJSON(e).uuid;if(this.attenuationDistance!==void 0)n.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)n.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)n.size=this.size;if(this.sizeAttenuation!==void 0)n.sizeAttenuation=this.sizeAttenuation;if(Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0)n.clippingPlanes=this.clippingPlanes.map((s)=>s.toJSON());if(this.rotation!==void 0)n.rotation=this.rotation;if(this.depthPacking!==void 0)n.depthPacking=this.depthPacking;if(this.linewidth!==void 0)n.linewidth=this.linewidth;if(this.linecap!==void 0)n.linecap=this.linecap;if(this.linejoin!==void 0)n.linejoin=this.linejoin;if(this.dashSize!==void 0)n.dashSize=this.dashSize;if(this.gapSize!==void 0)n.gapSize=this.gapSize;if(this.scale!==void 0)n.scale=this.scale;if(this.wireframe!==void 0)n.wireframe=this.wireframe;if(this.wireframeLinewidth!==void 0)n.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!==void 0)n.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!==void 0)n.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading!==void 0)n.flatShading=this.flatShading;if(this.fog!==void 0)n.fog=this.fog;if(Object.keys(this.userData).length>0)n.userData=this.userData;function i(s){let r=[];for(let o in s){let a=s[o];delete a.metadata,r.push(a)}return r}if(t){let s=i(e.textures),r=i(e.images);if(s.length>0)n.textures=s;if(r.length>0)n.images=r}return n}fromJSON(e,t){if(e.uuid!==void 0)this.uuid=e.uuid;if(e.name!==void 0)this.name=e.name;if(e.color!==void 0&&this.color!==void 0)this.color.setHex(e.color);if(e.roughness!==void 0)this.roughness=e.roughness;if(e.metalness!==void 0)this.metalness=e.metalness;if(e.sheen!==void 0)this.sheen=e.sheen;if(e.sheenColor!==void 0)this.sheenColor=new Me().setHex(e.sheenColor);if(e.sheenRoughness!==void 0)this.sheenRoughness=e.sheenRoughness;if(e.emissive!==void 0&&this.emissive!==void 0)this.emissive.setHex(e.emissive);if(e.specular!==void 0&&this.specular!==void 0)this.specular.setHex(e.specular);if(e.specularIntensity!==void 0)this.specularIntensity=e.specularIntensity;if(e.specularColor!==void 0&&this.specularColor!==void 0)this.specularColor.setHex(e.specularColor);if(e.shininess!==void 0)this.shininess=e.shininess;if(e.clearcoat!==void 0)this.clearcoat=e.clearcoat;if(e.clearcoatRoughness!==void 0)this.clearcoatRoughness=e.clearcoatRoughness;if(e.diffuseRoughness!==void 0)this.diffuseRoughness=e.diffuseRoughness;if(e.dispersion!==void 0)this.dispersion=e.dispersion;if(e.retroreflectivity!==void 0)this.retroreflectivity=e.retroreflectivity;if(e.iridescence!==void 0)this.iridescence=e.iridescence;if(e.iridescenceIOR!==void 0)this.iridescenceIOR=e.iridescenceIOR;if(e.iridescenceThicknessMinimum!==void 0)this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum;if(e.iridescenceThicknessMaximum!==void 0)this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum;if(e.iridescenceThicknessRange!==void 0)this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1];if(e.transmission!==void 0)this.transmission=e.transmission;if(e.thickness!==void 0)this.thickness=e.thickness;if(e.attenuationDistance!==void 0)this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance;if(e.attenuationColor!==void 0&&this.attenuationColor!==void 0)this.attenuationColor.setHex(e.attenuationColor);if(e.anisotropy!==void 0)this.anisotropy=e.anisotropy;if(e.anisotropyRotation!==void 0)this.anisotropyRotation=e.anisotropyRotation;if(e.fog!==void 0)this.fog=e.fog;if(e.flatShading!==void 0)this.flatShading=e.flatShading;if(e.blending!==void 0)this.blending=e.blending;if(e.combine!==void 0)this.combine=e.combine;if(e.side!==void 0)this.side=e.side;if(e.shadowSide!==void 0)this.shadowSide=e.shadowSide;if(e.opacity!==void 0)this.opacity=e.opacity;if(e.transparent!==void 0)this.transparent=e.transparent;if(e.alphaTest!==void 0)this.alphaTest=e.alphaTest;if(e.alphaHash!==void 0)this.alphaHash=e.alphaHash;if(e.depthFunc!==void 0)this.depthFunc=e.depthFunc;if(e.depthTest!==void 0)this.depthTest=e.depthTest;if(e.depthWrite!==void 0)this.depthWrite=e.depthWrite;if(e.colorWrite!==void 0)this.colorWrite=e.colorWrite;if(e.clippingPlanes!==void 0)this.clippingPlanes=e.clippingPlanes.map((n)=>new ni().fromJSON(n));if(e.clipIntersection!==void 0)this.clipIntersection=e.clipIntersection;if(e.clipShadows!==void 0)this.clipShadows=e.clipShadows;if(e.depthPacking!==void 0)this.depthPacking=e.depthPacking;if(e.blendSrc!==void 0)this.blendSrc=e.blendSrc;if(e.blendDst!==void 0)this.blendDst=e.blendDst;if(e.blendEquation!==void 0)this.blendEquation=e.blendEquation;if(e.blendSrcAlpha!==void 0)this.blendSrcAlpha=e.blendSrcAlpha;if(e.blendDstAlpha!==void 0)this.blendDstAlpha=e.blendDstAlpha;if(e.blendEquationAlpha!==void 0)this.blendEquationAlpha=e.blendEquationAlpha;if(e.blendColor!==void 0&&this.blendColor!==void 0)this.blendColor.setHex(e.blendColor);if(e.blendAlpha!==void 0)this.blendAlpha=e.blendAlpha;if(e.stencilWriteMask!==void 0)this.stencilWriteMask=e.stencilWriteMask;if(e.stencilFunc!==void 0)this.stencilFunc=e.stencilFunc;if(e.stencilRef!==void 0)this.stencilRef=e.stencilRef;if(e.stencilFuncMask!==void 0)this.stencilFuncMask=e.stencilFuncMask;if(e.stencilFail!==void 0)this.stencilFail=e.stencilFail;if(e.stencilZFail!==void 0)this.stencilZFail=e.stencilZFail;if(e.stencilZPass!==void 0)this.stencilZPass=e.stencilZPass;if(e.stencilWrite!==void 0)this.stencilWrite=e.stencilWrite;if(e.wireframe!==void 0)this.wireframe=e.wireframe;if(e.wireframeLinewidth!==void 0)this.wireframeLinewidth=e.wireframeLinewidth;if(e.wireframeLinecap!==void 0)this.wireframeLinecap=e.wireframeLinecap;if(e.wireframeLinejoin!==void 0)this.wireframeLinejoin=e.wireframeLinejoin;if(e.rotation!==void 0)this.rotation=e.rotation;if(e.linewidth!==void 0)this.linewidth=e.linewidth;if(e.linecap!==void 0)this.linecap=e.linecap;if(e.linejoin!==void 0)this.linejoin=e.linejoin;if(e.dashSize!==void 0)this.dashSize=e.dashSize;if(e.gapSize!==void 0)this.gapSize=e.gapSize;if(e.scale!==void 0)this.scale=e.scale;if(e.polygonOffset!==void 0)this.polygonOffset=e.polygonOffset;if(e.polygonOffsetFactor!==void 0)this.polygonOffsetFactor=e.polygonOffsetFactor;if(e.polygonOffsetUnits!==void 0)this.polygonOffsetUnits=e.polygonOffsetUnits;if(e.dithering!==void 0)this.dithering=e.dithering;if(e.alphaToCoverage!==void 0)this.alphaToCoverage=e.alphaToCoverage;if(e.premultipliedAlpha!==void 0)this.premultipliedAlpha=e.premultipliedAlpha;if(e.forceSinglePass!==void 0)this.forceSinglePass=e.forceSinglePass;if(e.allowOverride!==void 0)this.allowOverride=e.allowOverride;if(e.visible!==void 0)this.visible=e.visible;if(e.toneMapped!==void 0)this.toneMapped=e.toneMapped;if(e.userData!==void 0)this.userData=e.userData;if(e.vertexColors!==void 0)if(typeof e.vertexColors==="number")this.vertexColors=e.vertexColors>0;else this.vertexColors=e.vertexColors;if(e.size!==void 0)this.size=e.size;if(e.sizeAttenuation!==void 0)this.sizeAttenuation=e.sizeAttenuation;if(e.map!==void 0)this.map=t[e.map]||null;if(e.matcap!==void 0)this.matcap=t[e.matcap]||null;if(e.alphaMap!==void 0)this.alphaMap=t[e.alphaMap]||null;if(e.bumpMap!==void 0)this.bumpMap=t[e.bumpMap]||null;if(e.bumpScale!==void 0)this.bumpScale=e.bumpScale;if(e.normalMap!==void 0)this.normalMap=t[e.normalMap]||null;if(e.normalMapType!==void 0)this.normalMapType=e.normalMapType;if(e.normalScale!==void 0){let n=e.normalScale;if(Array.isArray(n)===!1)n=[n,n];this.normalScale=new Te().fromArray(n)}if(e.displacementMap!==void 0)this.displacementMap=t[e.displacementMap]||null;if(e.displacementScale!==void 0)this.displacementScale=e.displacementScale;if(e.displacementBias!==void 0)this.displacementBias=e.displacementBias;if(e.roughnessMap!==void 0)this.roughnessMap=t[e.roughnessMap]||null;if(e.metalnessMap!==void 0)this.metalnessMap=t[e.metalnessMap]||null;if(e.emissiveMap!==void 0)this.emissiveMap=t[e.emissiveMap]||null;if(e.emissiveIntensity!==void 0)this.emissiveIntensity=e.emissiveIntensity;if(e.specularMap!==void 0)this.specularMap=t[e.specularMap]||null;if(e.specularIntensityMap!==void 0)this.specularIntensityMap=t[e.specularIntensityMap]||null;if(e.specularColorMap!==void 0)this.specularColorMap=t[e.specularColorMap]||null;if(e.envMap!==void 0)this.envMap=t[e.envMap]||null;if(e.envMapRotation!==void 0)this.envMapRotation.fromArray(e.envMapRotation);if(e.envMapIntensity!==void 0)this.envMapIntensity=e.envMapIntensity;if(e.reflectivity!==void 0)this.reflectivity=e.reflectivity;if(e.refractionRatio!==void 0)this.refractionRatio=e.refractionRatio;if(e.lightMap!==void 0)this.lightMap=t[e.lightMap]||null;if(e.lightMapIntensity!==void 0)this.lightMapIntensity=e.lightMapIntensity;if(e.aoMap!==void 0)this.aoMap=t[e.aoMap]||null;if(e.aoMapIntensity!==void 0)this.aoMapIntensity=e.aoMapIntensity;if(e.gradientMap!==void 0)this.gradientMap=t[e.gradientMap]||null;if(e.clearcoatMap!==void 0)this.clearcoatMap=t[e.clearcoatMap]||null;if(e.clearcoatRoughnessMap!==void 0)this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null;if(e.clearcoatNormalMap!==void 0)this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null;if(e.clearcoatNormalScale!==void 0)this.clearcoatNormalScale=new Te().fromArray(e.clearcoatNormalScale);if(e.diffuseRoughnessMap!==void 0)this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null;if(e.iridescenceMap!==void 0)this.iridescenceMap=t[e.iridescenceMap]||null;if(e.iridescenceThicknessMap!==void 0)this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null;if(e.transmissionMap!==void 0)this.transmissionMap=t[e.transmissionMap]||null;if(e.thicknessMap!==void 0)this.thicknessMap=t[e.thicknessMap]||null;if(e.anisotropyMap!==void 0)this.anisotropyMap=t[e.anisotropyMap]||null;if(e.sheenColorMap!==void 0)this.sheenColorMap=t[e.sheenColorMap]||null;if(e.sheenRoughnessMap!==void 0)this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null;return this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){if(e===!0)this.version++}}var Ji=new I,Ac=new I,Ua=new I,Fa=new I;class rs{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ji)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);if(n<0)return t.copy(this.origin);return t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ji.subVectors(e,this.origin).dot(this.direction);if(t<0)return this.origin.distanceToSquared(e);return Ji.copy(this.origin).addScaledVector(this.direction,t),Ji.distanceToSquared(e)}distanceSqToSegment(e,t,n,i){Ac.copy(e).add(t).multiplyScalar(0.5),Ua.copy(t).sub(e).normalize(),Fa.copy(this.origin).sub(Ac);let s=e.distanceTo(t)*0.5,r=-this.direction.dot(Ua),o=Fa.dot(this.direction),a=-Fa.dot(Ua),l=Fa.lengthSq(),c=Math.abs(1-r*r),h,u,d,f;if(c>0)if(h=r*a-o,u=r*o-a,f=s*c,h>=0)if(u>=-f)if(u<=f){let _=1/c;h*=_,u*=_,d=h*(h+r*u+2*o)+u*(r*h+u+2*a)+l}else u=s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;else u=-s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;else if(u<=-f)h=Math.max(0,-(-r*s+o)),u=h>0?-s:Math.min(Math.max(-s,-a),s),d=-h*h+u*(u+2*a)+l;else if(u<=f)h=0,u=Math.min(Math.max(-s,-a),s),d=u*(u+2*a)+l;else h=Math.max(0,-(r*s+o)),u=h>0?s:Math.min(Math.max(-s,-a),s),d=-h*h+u*(u+2*a)+l;else u=r>0?-s:s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;if(n)n.copy(this.origin).addScaledVector(this.direction,h);if(i)i.copy(Ac).addScaledVector(Ua,u);return d}intersectSphere(e,t){if(e.radius<0)return null;Ji.subVectors(e.center,this.origin);let n=Ji.dot(this.direction),i=Ji.dot(Ji)-n*n,s=e.radius*e.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,a=n+r;if(a<0)return null;if(o<0)return this.at(a,t);return this.at(o,t)}intersectsSphere(e){if(e.radius<0)return!1;return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0){if(e.distanceToPoint(this.origin)===0)return 0;return null}let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);if(n===null)return null;return this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);if(t===0)return!0;if(e.normal.dot(this.direction)*t<0)return!0;return!1}intersectBox(e,t){let n,i,s,r,o,a,l=1/this.direction.x,c=1/this.direction.y,h=1/this.direction.z,u=this.origin;if(l>=0)n=(e.min.x-u.x)*l,i=(e.max.x-u.x)*l;else n=(e.max.x-u.x)*l,i=(e.min.x-u.x)*l;if(c>=0)s=(e.min.y-u.y)*c,r=(e.max.y-u.y)*c;else s=(e.max.y-u.y)*c,r=(e.min.y-u.y)*c;if(n>r||s>i)return null;if(s>n||isNaN(n))n=s;if(r<i||isNaN(i))i=r;if(h>=0)o=(e.min.z-u.z)*h,a=(e.max.z-u.z)*h;else o=(e.max.z-u.z)*h,a=(e.min.z-u.z)*h;if(n>a||o>i)return null;if(o>n||n!==n)n=o;if(a<i||i!==i)i=a;if(i<0)return null;return this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Ji)!==null}intersectTriangle(e,t,n,i,s){let r=this.origin,o=this.direction,a=o.x,l=o.y,c=o.z,h=e.x-r.x,u=e.y-r.y,d=e.z-r.z,f=t.x-r.x,_=t.y-r.y,x=t.z-r.z,p=n.x-r.x,g=n.y-r.y,v=n.z-r.z,b=Math.abs(a),S=Math.abs(l),E=Math.abs(c),M,m,y,R,C,A,F,N,D,G,B,O;if(b>=S&&b>=E)if(y=a,A=h,D=f,O=p,a>=0)M=l,m=c,R=u,C=d,F=_,N=x,G=g,B=v;else M=c,m=l,R=d,C=u,F=x,N=_,G=v,B=g;else if(S>=E)if(y=l,A=u,D=_,O=g,l>=0)M=c,m=a,R=d,C=h,F=x,N=f,G=v,B=p;else M=a,m=c,R=h,C=d,F=f,N=x,G=p,B=v;else if(y=c,A=d,D=x,O=v,c>=0)M=a,m=l,R=h,C=u,F=f,N=_,G=p,B=g;else M=l,m=a,R=u,C=h,F=_,N=f,G=g,B=p;if(y===0)return null;let Z=M/y,V=m/y,re=1/y,Y=R-Z*A,Q=C-V*A,ee=F-Z*D,H=N-V*D,he=G-Z*O,de=B-V*O,fe=he*H-de*ee,pe=Y*de-Q*he,Ge=ee*Q-H*Y;if(i){if(fe<0||pe<0||Ge<0)return null}else if((fe<0||pe<0||Ge<0)&&(fe>0||pe>0||Ge>0))return null;let xe=fe+pe+Ge;if(xe===0)return null;let Ne=re*(fe*A+pe*D+Ge*O);if(xe>0?Ne<0:Ne>0)return null;return this.at(Ne/xe,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Xn extends On{constructor(e){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}var md=new Ee,qs=new rs,Oa=new Wn,gd=new I,Ba=new I,za=new I,ka=new I,_d=new I,xd=new I,yd=new I,Ha=new Te,Ga=new Te,Va=new Te,Rc=new bt,Wa=new bt,vd=new I,Xa=new I;class nt extends Xt{constructor(e=new At,t=new Xn){super();this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let i=this.geometry,s=i.attributes[e],r=i.morphAttributes[e],o=i.morphTargetsRelative;n.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Wa.setScalar(0);for(let l=0,c=r.length;l<c;l++){let h=a[l];if(h===0)continue;if(Rc.fromBufferAttribute(r[l],t),o)Wa.addScaledVector(Rc,h);else Wa.addScaledVector(Rc.sub(n),h)}n.add(Wa)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,s=this.matrixWorld;if(i===void 0)return;if(n.boundingSphere===null)n.computeBoundingSphere();if(Oa.copy(n.boundingSphere),Oa.applyMatrix4(s),qs.copy(e.ray).recast(e.near),Oa.containsPoint(qs.origin)===!1){if(qs.intersectSphere(Oa,gd)===null)return;if(qs.origin.distanceToSquared(gd)>(e.far-e.near)**2)return}if(md.copy(s).invert(),qs.copy(e.ray).applyMatrix4(md),n.boundingBox!==null){if(qs.intersectsBox(n.boundingBox)===!1)return}this._computeIntersections(e,t,qs)}_computeIntersections(e,t,n){let i,s=this.geometry,r=this.material,o=s.index,a=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,h=s.attributes.normal,u=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(r))for(let f=0,_=u.length;f<_;f++){let x=u[f],p=r[x.materialIndex],g=Math.max(x.start,d.start),v=Math.min(o.count,Math.min(x.start+x.count,d.start+d.count));for(let b=g,S=v;b<S;b+=3){let E=o.getX(b),M=o.getX(b+1),m=o.getX(b+2);if(i=qa(this,p,e,n,l,c,h,E,M,m),i)i.faceIndex=Math.floor(b/3),i.face.materialIndex=x.materialIndex,t.push(i)}}else{let f=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let x=f,p=_;x<p;x+=3){let g=o.getX(x),v=o.getX(x+1),b=o.getX(x+2);if(i=qa(this,r,e,n,l,c,h,g,v,b),i)i.faceIndex=Math.floor(x/3),t.push(i)}}else if(a!==void 0)if(Array.isArray(r))for(let f=0,_=u.length;f<_;f++){let x=u[f],p=r[x.materialIndex],g=Math.max(x.start,d.start),v=Math.min(a.count,Math.min(x.start+x.count,d.start+d.count));for(let b=g,S=v;b<S;b+=3){let E=b,M=b+1,m=b+2;if(i=qa(this,p,e,n,l,c,h,E,M,m),i)i.faceIndex=Math.floor(b/3),i.face.materialIndex=x.materialIndex,t.push(i)}}else{let f=Math.max(0,d.start),_=Math.min(a.count,d.start+d.count);for(let x=f,p=_;x<p;x+=3){let g=x,v=x+1,b=x+2;if(i=qa(this,r,e,n,l,c,h,g,v,b),i)i.faceIndex=Math.floor(x/3),t.push(i)}}}}function J0(e,t,n,i,s,r,o,a){let l;if(t.side===1)l=i.intersectTriangle(o,r,s,!0,a);else l=i.intersectTriangle(s,r,o,t.side===0,a);if(l===null)return null;Xa.copy(a),Xa.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(Xa);if(c<n.near||c>n.far)return null;return{distance:c,point:Xa.clone(),object:e}}function qa(e,t,n,i,s,r,o,a,l,c){e.getVertexAttribute("position",a,Ba),e.getVertexAttribute("position",l,za),e.getVertexAttribute("position",c,ka);let h=J0(e,t,n,i,Ba,za,ka,vd);if(h){let u=new I;if(es.getBarycoord(vd,Ba,za,ka,u),s)e.getVertexAttribute("uv",a,Ha),e.getVertexAttribute("uv",l,Ga),e.getVertexAttribute("uv",c,Va),h.uv=new Te().addScaledVector(Ha,u.x).addScaledVector(Ga,u.y).addScaledVector(Va,u.z);if(r)e.getVertexAttribute("uv1",a,Ha),e.getVertexAttribute("uv1",l,Ga),e.getVertexAttribute("uv1",c,Va),h.uv1=new Te().addScaledVector(Ha,u.x).addScaledVector(Ga,u.y).addScaledVector(Va,u.z);if(o){if(e.getVertexAttribute("normal",a,_d),e.getVertexAttribute("normal",l,xd),e.getVertexAttribute("normal",c,yd),h.normal=new I().addScaledVector(_d,u.x).addScaledVector(xd,u.y).addScaledVector(yd,u.z),h.normal.dot(i.direction)>0)h.normal.multiplyScalar(-1)}let d={a,b:l,c,normal:new I,materialIndex:0};es.getNormal(Ba,za,ka,d.normal),h.face=d,h.barycoord=u}return h}var wo=new bt,Md=new bt,Sd=new bt,bd=new bt,To=new bt,$a=new I,Cc=new Wn,wd=new Ee,Ic=new rs;class As extends nt{constructor(e,t){super(e,t);this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode="attached",this.bindMatrix=new Ee,this.bindMatrixInverse=new Ee,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;if(this.boundingBox===null)this.boundingBox=new ai;this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$a),this.boundingBox.expandByPoint($a)}computeBoundingSphere(){let e=this.geometry;if(this.boundingSphere===null)this.boundingSphere=new Wn;this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,$a),this.boundingSphere.expandByPoint($a)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;if(n===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(Cc.copy(this.boundingSphere),Cc.applyMatrix4(i),e.ray.intersectsSphere(Cc)===!1)return;if(wd.copy(i).invert(),Ic.copy(e.ray).applyMatrix4(wd),this.boundingBox!==null){if(Ic.intersectsBox(this.boundingBox)===!1)return}this._computeIntersections(e,t,Ic)}getVertexAttribute(e,t,n){if(super.getVertexAttribute(e,t,n),e==="position")this.applyBoneTransform(t,n);else if(e==="normal"||e==="tangent")To.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,To),n.x=To.x,n.y=To.y,n.z=To.z;return n}bind(e,t){if(this.skeleton=e,t===void 0)this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld;this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new bt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let s=1/e.manhattanLength();if(s!==1/0)e.multiplyScalar(s);else e.set(1,0,0,0);t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.bindMode==="attached")this.bindMatrixInverse.copy(this.matrixWorld).invert();else if(this.bindMode==="detached")this.bindMatrixInverse.copy(this.bindMatrix).invert();else $e("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;if(Md.fromBufferAttribute(i.attributes.skinIndex,e),Sd.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4)wo.copy(t),t.set(0,0,0,0);else wo.set(t.x,t.y,t.z,1),t.set(0,0,0);wo.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let r=Sd.getComponent(s);if(r!==0){let o=Md.getComponent(s);bd.copy(wo).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),t.addScaledVector(bd,r)}}if(t.isVector4)t.w=wo.w;return t.applyMatrix4(this.bindMatrixInverse)}}class Fi extends Xt{constructor(){super();this.isBone=!0,this.type="Bone"}}class os extends ln{constructor(e=null,t=1,n=1,i,s,r,o,a,l=1003,c=1003,h,u){super(null,r,o,a,l,c,i,s,h,u);this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}var Td=new Ee,Q0=new Ee;class as{constructor(e=[],t=[]){this.uuid=Ui(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){$e("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ee)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Ee;if(this.bones[e])n.copy(this.bones[e].matrixWorld).invert();this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];if(n)n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];if(n){if(n.parent&&n.parent.isBone)n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld);else n.matrix.copy(n.matrixWorld);n.matrix.decompose(n.position,n.quaternion,n.scale)}}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=e.length;s<r;s++){let o=e[s]?e[s].matrixWorld:Q0;Td.multiplyMatrices(o,t[s]),Td.toArray(n,s*16)}if(i!==null)i.needsUpdate=!0}clone(){return new as(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new os(t,e,e,1023,1015);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}return}dispose(){if(this.boneTexture!==null)this.boneTexture.dispose(),this.boneTexture=null;if(this.previousBoneTexture!==null)this.previousBoneTexture.dispose(),this.previousBoneTexture=null}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let s=e.bones[n],r=t[s];if(r===void 0)$e("Skeleton: No bone found with UUID:",s),r=new Fi;this.bones.push(r),this.boneInverses.push(new Ee().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){let r=t[i];e.bones.push(r.uuid);let o=n[i];e.boneInverses.push(o.toArray())}return e}}class Mn extends mt{constructor(e,t,n,i=1){super(e,t,n);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}var Rr=new Ee,Ed=new Ee,Ya=[],Ad=new ai,eg=new Ee,Eo=new nt,Ao=new Wn;class Rs extends nt{constructor(e,t,n){super(e,t);this.isInstancedMesh=!0,this.instanceMatrix=new Mn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,eg)}computeBoundingBox(){let e=this.geometry,t=this.count;if(this.boundingBox===null)this.boundingBox=new ai;if(e.boundingBox===null)e.computeBoundingBox();this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Rr),Ad.copy(e.boundingBox).applyMatrix4(Rr),this.boundingBox.union(Ad)}computeBoundingSphere(){let e=this.geometry,t=this.count;if(this.boundingSphere===null)this.boundingSphere=new Wn;if(e.boundingSphere===null)e.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Rr),Ao.copy(e.boundingSphere).applyMatrix4(Rr),this.boundingSphere.union(Ao)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){if(this.instanceColor===null)return t.setRGB(1,1,1);else return t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=e*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(Eo.geometry=this.geometry,Eo.material=this.material,Eo.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(Ao.copy(this.boundingSphere),Ao.applyMatrix4(n),e.ray.intersectsSphere(Ao)===!1)return;for(let s=0;s<i;s++){this.getMatrixAt(s,Rr),Ed.multiplyMatrices(n,Rr),Eo.matrixWorld=Ed,Eo.raycast(e,Ya);for(let r=0,o=Ya.length;r<o;r++){let a=Ya[r];a.instanceId=s,a.object=this,t.push(a)}Ya.length=0}}setColorAt(e,t){if(this.instanceColor===null)this.instanceColor=new Mn(new Float32Array(this.instanceMatrix.count*3).fill(1),3);return t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;if(this.morphTexture===null)this.morphTexture=new os(new Float32Array(i*this.count),i,this.count,1028,1015);let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let o=this.geometry.morphTargetsRelative?1:1-r,a=i*e;return s[a]=o,s.set(n,a+1),this}updateMorphTargets(){}dispose(){if(super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null)this.instanceColor.dispose();if(this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null;if(this.previousMorphTexture!==null)this.previousMorphTexture.dispose(),this.previousMorphTexture=null}}var $s=new Wn,tg=new Te(0.5,0.5),Za=new I;class Zs{constructor(e=new ni,t=new ni,n=new ni,i=new ni,s=new ni,r=new ni){this.planes=[e,t,n,i,s,r]}set(e,t,n,i,s,r){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2000,n=!1){let i=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],_=s[9],x=s[10],p=s[11],g=s[12],v=s[13],b=s[14],S=s[15];if(i[0].setComponents(l-r,d-c,p-f,S-g).normalize(),i[1].setComponents(l+r,d+c,p+f,S+g).normalize(),i[2].setComponents(l+o,d+h,p+_,S+v).normalize(),i[3].setComponents(l-o,d-h,p-_,S-v).normalize(),n)i[4].setComponents(a,u,x,b).normalize(),i[5].setComponents(l-a,d-u,p-x,S-b).normalize();else if(i[4].setComponents(l-a,d-u,p-x,S-b).normalize(),t===2000)i[5].setComponents(l+a,d+u,p+x,S+b).normalize();else if(t===2001)i[5].setComponents(a,u,x,b).normalize();else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0){if(e.boundingSphere===null)e.computeBoundingSphere();$s.copy(e.boundingSphere).applyMatrix4(e.matrixWorld)}else{let t=e.geometry;if(t.boundingSphere===null)t.computeBoundingSphere();$s.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($s)}intersectsSprite(e){$s.center.set(0,0,0);let t=tg.distanceTo(e.center);return $s.radius=0.7071067811865476+t,$s.applyMatrix4(e.matrixWorld),this.intersectsSphere($s)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(Za.x=i.normal.x>0?e.max.x:e.min.x,Za.y=i.normal.y>0?e.max.y:e.min.y,Za.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Za)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}var Rd=new Ee;class yl{constructor(){this.coordinateSystem=2000,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let s=t[i];if(Rd.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),n[i]===void 0)n[i]=new Zs;n[i].setFromProjectionMatrix(Rd,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++){if(t[i]===void 0)t[i]=new Zs;t[i].copy(n[i])}return this._count=e._count,this}clone(){return new yl().copy(this)}}class jo extends On{constructor(e){super();this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Me(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}var il=new I,sl=new I,Cd=new Ee,Ro=new rs,Ka=new Wn,Pc=new I,Id=new I;class Vr extends Xt{constructor(e=new At,t=new jo){super();this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)il.fromBufferAttribute(t,i-1),sl.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=il.distanceTo(sl);e.setAttribute("lineDistance",new ot(n,1))}else $e("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null)n.computeBoundingSphere();if(Ka.copy(n.boundingSphere),Ka.applyMatrix4(i),Ka.radius+=s,e.ray.intersectsSphere(Ka)===!1)return;Cd.copy(i).invert(),Ro.copy(e.ray).applyMatrix4(Cd);let o=s/i.getMaxScaleOnAxis(),a=o*o,l=this.isLineSegments?2:1,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,r.start),f=Math.min(c.count,r.start+r.count);for(let _=d,x=f-1;_<x;_+=l){let p=c.getX(_),g=c.getX(_+1),v=ja(this,e,Ro,a,p,g,_);if(v)t.push(v)}if(this.isLineLoop){let _=c.getX(f-1),x=c.getX(d),p=ja(this,e,Ro,a,_,x,f-1);if(p)t.push(p)}}else{let d=Math.max(0,r.start),f=Math.min(u.count,r.start+r.count);for(let _=d,x=f-1;_<x;_+=l){let p=ja(this,e,Ro,a,_,_+1,_);if(p)t.push(p)}if(this.isLineLoop){let _=ja(this,e,Ro,a,f-1,d,f-1);if(_)t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function ja(e,t,n,i,s,r,o){let a=e.geometry.attributes.position;if(il.fromBufferAttribute(a,s),sl.fromBufferAttribute(a,r),n.distanceSqToSegment(il,sl,Pc,Id)>i)return;Pc.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Pc);if(c<t.near||c>t.far)return;return{distance:c,point:Id.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Pd=new I,Ld=new I;class vl extends Vr{constructor(e,t){super(e,t);this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)Pd.fromBufferAttribute(t,i),Ld.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Pd.distanceTo(Ld);e.setAttribute("lineDistance",new ot(n,1))}else $e("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Ml extends Vr{constructor(e,t){super(e,t);this.isLineLoop=!0,this.type="LineLoop"}}class Jo extends On{constructor(e){super();this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Me(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}var Dd=new Ee,Oc=new rs,Ja=new Wn,Qa=new I;class Sl extends Xt{constructor(e=new At,t=new Jo){super();this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){if(super.copy(e,t),e.morphTargetInfluences!==void 0)this.morphTargetInfluences=e.morphTargetInfluences.slice();else this.morphTargetInfluences=void 0;if(e.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary);else this.morphTargetDictionary=void 0;return this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null)n.computeBoundingSphere();if(Ja.copy(n.boundingSphere),Ja.applyMatrix4(i),Ja.radius+=s,e.ray.intersectsSphere(Ja)===!1)return;Dd.copy(i).invert(),Oc.copy(e.ray).applyMatrix4(Dd);let o=s/i.getMaxScaleOnAxis(),a=o*o,l=n.index,h=n.attributes.position;if(l!==null){let u=Math.max(0,r.start),d=Math.min(l.count,r.start+r.count);for(let f=u,_=d;f<_;f++){let x=l.getX(f);Qa.fromBufferAttribute(h,x),Nd(Qa,x,a,i,e,t,this)}}else{let u=Math.max(0,r.start),d=Math.min(h.count,r.start+r.count);for(let f=u,_=d;f<_;f++)Qa.fromBufferAttribute(h,f),Nd(Qa,f,a,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Nd(e,t,n,i,s,r,o){let a=Oc.distanceSqToPoint(e);if(a<n){let l=new I;Oc.closestPointToPoint(e,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class bl extends ln{constructor(e=[],t=301,n,i,s,r,o,a,l,c){super(e,t,n,i,s,r,o,a,l,c);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class wl extends ln{constructor(e,t,n,i,s,r,o,a,l){super(e,t,n,i,s,r,o,a,l);this.isCanvasTexture=!0,this.needsUpdate=!0}}class Cs extends ln{constructor(e,t,n=1014,i,s,r,o=1003,a=1003,l,c=1026,h=1){if(c!==1026&&c!==1027)throw Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:h};super(u,i,s,r,o,a,c,n,l);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Xo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}}class Tl extends Cs{constructor(e,t=1014,n=301,i,s,r=1003,o=1003,a,l=1026){let c={width:e,height:e,depth:1},h=[c,c,c,c,c,c];super(e,e,t,n,i,s,r,o,a,l);this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}}class El extends ln{constructor(e=null){super();this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class Oi extends At{constructor(e=1,t=1,n=1,i=1,s=1,r=1){super();this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};let o=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);let a=[],l=[],c=[],h=[],u=0,d=0;f("z","y","x",-1,-1,n,t,e,r,s,0),f("z","y","x",1,-1,n,t,-e,r,s,1),f("x","z","y",1,1,e,n,t,i,r,2),f("x","z","y",1,-1,e,n,-t,i,r,3),f("x","y","z",1,-1,e,t,n,i,s,4),f("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(a),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(c,3)),this.setAttribute("uv",new ot(h,2));function f(_,x,p,g,v,b,S,E,M,m,y){let R=b/M,C=S/m,A=b/2,F=S/2,N=E/2,D=M+1,G=m+1,B=0,O=0,Z=new I;for(let V=0;V<G;V++){let re=V*C-F;for(let Y=0;Y<D;Y++){let Q=Y*R-A;Z[_]=Q*g,Z[x]=re*v,Z[p]=N,l.push(Z.x,Z.y,Z.z),Z[_]=0,Z[x]=0,Z[p]=E>0?1:-1,c.push(Z.x,Z.y,Z.z),h.push(Y/M),h.push(1-V/m),B+=1}}for(let V=0;V<m;V++)for(let re=0;re<M;re++){let Y=u+re+D*V,Q=u+re+D*(V+1),ee=u+(re+1)+D*(V+1),H=u+(re+1)+D*V;a.push(Y,Q,H),a.push(Q,ee,H),O+=6}o.addGroup(d,O,y),d+=O,u+=B}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Oi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}class Qo extends At{constructor(e=1,t=1,n=4,i=8,s=1){super();this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:n,radialSegments:i,heightSegments:s},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),s=Math.max(1,Math.floor(s));let r=[],o=[],a=[],l=[],c=t/2,h=Math.PI/2*e,u=t,d=2*h+u,f=n*2+s,_=i+1,x=new I,p=new I;for(let g=0;g<=f;g++){let v=0,b=0,S=0,E=0;if(g<=n){let y=g/n,R=y*Math.PI/2;b=-c-e*Math.cos(R),S=e*Math.sin(R),E=-e*Math.cos(R),v=y*h}else if(g<=n+s){let y=(g-n)/s;b=-c+y*t,S=e,E=0,v=h+y*u}else{let y=(g-n-s)/n,R=y*Math.PI/2;b=c+e*Math.sin(R),S=e*Math.cos(R),E=e*Math.sin(R),v=h+u+y*h}let M=Math.max(0,Math.min(1,v/d)),m=0;if(g===0)m=-0.5/i;else if(g===f)m=0.5/i;for(let y=0;y<=i;y++){let R=y/i,C=R*Math.PI*2,A=Math.sin(C),F=Math.cos(C);p.x=-S*F,p.y=b,p.z=S*A,o.push(p.x,p.y,p.z),x.set(-S*F,E,S*A),x.normalize(),a.push(x.x,x.y,x.z),l.push(R+m,M)}if(g>0){let y=(g-1)*_;for(let R=0;R<i;R++){let C=y+R,A=y+R+1,F=g*_+R,N=g*_+R+1;r.push(C,A,F),r.push(A,N,F)}}}this.setIndex(r),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(a,3)),this.setAttribute("uv",new ot(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qo(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}}class ea extends At{constructor(e=1,t=32,n=0,i=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let s=[],r=[],o=[],a=[],l=new I,c=new Te;r.push(0,0,0),o.push(0,0,1),a.push(0.5,0.5);for(let h=0,u=3;h<=t;h++,u+=3){let d=n+h/t*i;l.x=e*Math.cos(d),l.y=e*Math.sin(d),r.push(l.x,l.y,l.z),o.push(0,0,1),c.x=(r[u]/e+1)/2,c.y=(r[u+1]/e+1)/2,a.push(c.x,c.y)}for(let h=1;h<=t;h++)s.push(h,h+1,0);this.setIndex(s),this.setAttribute("position",new ot(r,3)),this.setAttribute("normal",new ot(o,3)),this.setAttribute("uv",new ot(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ea(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Wr extends At{constructor(e=1,t=1,n=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a};let l=this;i=Math.floor(i),s=Math.floor(s);let c=[],h=[],u=[],d=[],f=0,_=[],x=n/2,p=0;if(g(),r===!1){if(e>0)v(!0);if(t>0)v(!1)}this.setIndex(c),this.setAttribute("position",new ot(h,3)),this.setAttribute("normal",new ot(u,3)),this.setAttribute("uv",new ot(d,2));function g(){let b=new I,S=new I,E=0,M=(t-e)/n;for(let m=0;m<=s;m++){let y=[],R=m/s,C=R*(t-e)+e;for(let A=0;A<=i;A++){let F=A/i,N=F*a+o,D=Math.sin(N),G=Math.cos(N);S.x=C*D,S.y=-R*n+x,S.z=C*G,h.push(S.x,S.y,S.z),b.set(D,M,G).normalize(),u.push(b.x,b.y,b.z),d.push(F,1-R),y.push(f++)}_.push(y)}for(let m=0;m<i;m++)for(let y=0;y<s;y++){let R=_[y][m],C=_[y+1][m],A=_[y+1][m+1],F=_[y][m+1];if(e>0||y!==0)c.push(R,C,F),E+=3;if(t>0||y!==s-1)c.push(C,A,F),E+=3}l.addGroup(p,E,0),p+=E}function v(b){let S=f,E=new Te,M=new I,m=0,y=b===!0?e:t,R=b===!0?1:-1;for(let A=1;A<=i;A++)h.push(0,x*R,0),u.push(0,R,0),d.push(0.5,0.5),f++;let C=f;for(let A=0;A<=i;A++){let N=A/i*a+o,D=Math.cos(N),G=Math.sin(N);M.x=y*G,M.y=x*R,M.z=y*D,h.push(M.x,M.y,M.z),u.push(0,R,0),E.x=D*0.5+0.5,E.y=G*0.5*R+0.5,d.push(E.x,E.y),f++}for(let A=0;A<i;A++){let F=S+A,N=C+A;if(b===!0)c.push(N,N+1,F);else c.push(N+1,N,F);m+=3}l.addGroup(p,m,b===!0?1:2),p+=m}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wr(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class bi{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){$e("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),s=0;t.push(0);for(let r=1;r<=e;r++)n=this.getPoint(r/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,s=n.length,r;if(t)r=t;else r=e*n[s-1];let o=0,a=s-1,l;while(o<=a)if(i=Math.floor(o+(a-o)/2),l=n[i]-r,l<0)o=i+1;else if(l>0)a=i-1;else{a=i;break}if(i=a,n[i]===r)return i/(s-1);let c=n[i],u=n[i+1]-c,d=(r-c)/u;return(i+d)/(s-1)}getTangent(e,t){let i=e-0.0001,s=e+0.0001;if(i<0)i=0;if(s>1)s=1;let r=this.getPoint(i),o=this.getPoint(s),a=t||(r.isVector2?new Te:new I);return a.copy(o).sub(r).normalize(),a}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,i=[],s=[],r=[],o=new I,a=new Ee;for(let d=0;d<=e;d++){let f=d/e;i[d]=this.getTangentAt(f,new I)}s[0]=new I,r[0]=new I;let l=Number.MAX_VALUE,c=Math.abs(i[0].x),h=Math.abs(i[0].y),u=Math.abs(i[0].z);if(c<=l)l=c,n.set(1,0,0);if(h<=l)l=h,n.set(0,1,0);if(u<=l)n.set(0,0,1);o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),r[0].crossVectors(i[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),r[d]=r[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let f=Math.acos(ht(i[d-1].dot(i[d]),-1,1));s[d].applyMatrix4(a.makeRotationAxis(o,f))}r[d].crossVectors(i[d],s[d])}if(t===!0){let d=Math.acos(ht(s[0].dot(s[e]),-1,1));if(d/=e,i[0].dot(o.crossVectors(s[0],s[e]))>0)d=-d;for(let f=1;f<=e;f++)s[f].applyMatrix4(a.makeRotationAxis(i[f],d*f)),r[f].crossVectors(i[f],s[f])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}}class Al extends bi{constructor(e=0,t=0,n=1,i=1,s=0,r=Math.PI*2,o=!1,a=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=o,this.aRotation=a}getPoint(e,t=new Te){let n=t,i=Math.PI*2,s=this.aEndAngle-this.aStartAngle,r=Math.abs(s)<Number.EPSILON;while(s<0)s+=i;while(s>i)s-=i;if(s<Number.EPSILON)if(r)s=0;else s=i;if(this.aClockwise===!0&&!r)if(s===i)s=-i;else s=s-i;let o=this.aStartAngle+e*s,a=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let c=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=a-this.aX,d=l-this.aY;a=u*c-d*h+this.aX,l=u*h+d*c+this.aY}return n.set(a,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class $h extends Al{constructor(e,t,n,i,s,r){super(e,t,n,n,i,s,r);this.isArcCurve=!0,this.type="ArcCurve"}}function Yh(){let e=0,t=0,n=0,i=0;function s(r,o,a,l){e=r,t=a,n=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return e+t*r+n*o+i*a}}}var Ud=new I,Fd=new I,Lc=new Yh,Dc=new Yh,Nc=new Yh;class nr extends bi{constructor(e=[],t=!1,n="centripetal",i=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new I){let n=t,i=this.points,s=i.length,r=(s-(this.closed?0:1))*e,o=Math.floor(r),a=r-o;if(this.closed)o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s;else if(a===0&&o===s-1)o=s-2,a=1;let l,c;if(this.closed||o>0)l=i[(o-1)%s];else Fd.subVectors(i[0],i[1]).add(i[0]),l=Fd;let h=i[o%s],u=i[(o+1)%s];if(this.closed||o+2<s)c=i[(o+2)%s];else Ud.subVectors(i[s-1],i[s-2]).add(i[s-1]),c=Ud;if(this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?0.5:0.25,f=Math.pow(l.distanceToSquared(h),d),_=Math.pow(h.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(c),d);if(_<0.0001)_=1;if(f<0.0001)f=_;if(x<0.0001)x=_;Lc.initNonuniformCatmullRom(l.x,h.x,u.x,c.x,f,_,x),Dc.initNonuniformCatmullRom(l.y,h.y,u.y,c.y,f,_,x),Nc.initNonuniformCatmullRom(l.z,h.z,u.z,c.z,f,_,x)}else if(this.curveType==="catmullrom")Lc.initCatmullRom(l.x,h.x,u.x,c.x,this.tension),Dc.initCatmullRom(l.y,h.y,u.y,c.y,this.tension),Nc.initCatmullRom(l.z,h.z,u.z,c.z,this.tension);return n.set(Lc.calc(a),Dc.calc(a),Nc.calc(a)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new I().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Od(e,t,n,i,s){let r=(i-t)*0.5,o=(s-n)*0.5,a=e*e,l=e*a;return(2*n-2*i+r+o)*l+(-3*n+3*i-2*r-o)*a+r*e+n}function ng(e,t){let n=1-e;return n*n*t}function ig(e,t){return 2*(1-e)*e*t}function sg(e,t){return e*e*t}function Lo(e,t,n,i){return ng(e,t)+ig(e,n)+sg(e,i)}function rg(e,t){let n=1-e;return n*n*n*t}function og(e,t){let n=1-e;return 3*n*n*e*t}function ag(e,t){return 3*(1-e)*e*e*t}function lg(e,t){return e*e*e*t}function Do(e,t,n,i,s){return rg(e,t)+og(e,n)+ag(e,i)+lg(e,s)}class Zh extends bi{constructor(e=new Te,t=new Te,n=new Te,i=new Te){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new Te){let n=t,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(Do(e,i.x,s.x,r.x,o.x),Do(e,i.y,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Kh extends bi{constructor(e=new I,t=new I,n=new I,i=new I){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new I){let n=t,i=this.v0,s=this.v1,r=this.v2,o=this.v3;return n.set(Do(e,i.x,s.x,r.x,o.x),Do(e,i.y,s.y,r.y,o.y),Do(e,i.z,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class jh extends bi{constructor(e=new Te,t=new Te){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Te){let n=t;if(e===1)n.copy(this.v2);else n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1);return n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Te){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Jh extends bi{constructor(e=new I,t=new I){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new I){let n=t;if(e===1)n.copy(this.v2);else n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1);return n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new I){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Qh extends bi{constructor(e=new Te,t=new Te,n=new Te){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Te){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(Lo(e,i.x,s.x,r.x),Lo(e,i.y,s.y,r.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Rl extends bi{constructor(e=new I,t=new I,n=new I){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new I){let n=t,i=this.v0,s=this.v1,r=this.v2;return n.set(Lo(e,i.x,s.x,r.x),Lo(e,i.y,s.y,r.y),Lo(e,i.z,s.z,r.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class eu extends bi{constructor(e=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Te){let n=t,i=this.points,s=(i.length-1)*e,r=Math.floor(s),o=s-r,a=i[r===0?r:r-1],l=i[r],c=i[r>i.length-2?i.length-1:r+1],h=i[r>i.length-3?i.length-1:r+2];return n.set(Od(o,a.x,l.x,c.x,h.x),Od(o,a.y,l.y,c.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new Te().fromArray(i))}return this}}var cg=Object.freeze({__proto__:null,ArcCurve:$h,CatmullRomCurve3:nr,CubicBezierCurve:Zh,CubicBezierCurve3:Kh,EllipseCurve:Al,LineCurve:jh,LineCurve3:Jh,QuadraticBezierCurve:Qh,QuadraticBezierCurve3:Rl,SplineCurve:eu});class ir extends At{constructor(e=1,t=1,n=1,i=1){super();this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let s=e/2,r=t/2,o=Math.floor(n),a=Math.floor(i),l=o+1,c=a+1,h=e/o,u=t/a,d=[],f=[],_=[],x=[];for(let p=0;p<c;p++){let g=p*u-r;for(let v=0;v<l;v++){let b=v*h-s;f.push(b,-g,0),_.push(0,0,1),x.push(v/o),x.push(1-p/a)}}for(let p=0;p<a;p++)for(let g=0;g<o;g++){let v=g+l*p,b=g+l*(p+1),S=g+1+l*(p+1),E=g+1+l*p;d.push(v,b,E),d.push(b,S,E)}this.setIndex(d),this.setAttribute("position",new ot(f,3)),this.setAttribute("normal",new ot(_,3)),this.setAttribute("uv",new ot(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ir(e.width,e.height,e.widthSegments,e.heightSegments)}}class ls extends At{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,r=0,o=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let a=Math.min(r+o,Math.PI),l=0,c=[],h=new I,u=new I,d=[],f=[],_=[],x=[];for(let p=0;p<=n;p++){let g=[],v=p/n,b=r+v*o,S=e*Math.cos(b),E=Math.sqrt(e*e-S*S),M=0;if(p===0&&r===0)M=0.5/t;else if(p===n&&a===Math.PI)M=-0.5/t;for(let m=0;m<=t;m++){let y=m/t,R=i+y*s;h.x=-E*Math.cos(R),h.y=S,h.z=E*Math.sin(R),f.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),x.push(y+M,1-v),g.push(l++)}c.push(g)}for(let p=0;p<n;p++)for(let g=0;g<t;g++){let v=c[p][g+1],b=c[p][g],S=c[p+1][g],E=c[p+1][g+1];if(p!==0||r>0)d.push(v,b,E);if(p!==n-1||a<Math.PI)d.push(b,S,E)}this.setIndex(d),this.setAttribute("position",new ot(f,3)),this.setAttribute("normal",new ot(_,3)),this.setAttribute("uv",new ot(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ls(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class ta extends At{constructor(e=new Rl(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),t=64,n=1,i=8,s=!1){super();this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:s};let r=e.computeFrenetFrames(t,s);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let o=new I,a=new I,l=new Te,c=new I,h=[],u=[],d=[],f=[];_(),this.setIndex(f),this.setAttribute("position",new ot(h,3)),this.setAttribute("normal",new ot(u,3)),this.setAttribute("uv",new ot(d,2));function _(){for(let v=0;v<t;v++)x(v);x(s===!1?t:0),g(),p()}function x(v){c=e.getPointAt(v/t,c);let b=r.normals[v],S=r.binormals[v];for(let E=0;E<=i;E++){let M=E/i*Math.PI*2,m=Math.sin(M),y=-Math.cos(M);a.x=y*b.x+m*S.x,a.y=y*b.y+m*S.y,a.z=y*b.z+m*S.z,a.normalize(),u.push(a.x,a.y,a.z),o.x=c.x+n*a.x,o.y=c.y+n*a.y,o.z=c.z+n*a.z,h.push(o.x,o.y,o.z)}}function p(){for(let v=1;v<=t;v++)for(let b=1;b<=i;b++){let S=(i+1)*(v-1)+(b-1),E=(i+1)*v+(b-1),M=(i+1)*v+b,m=(i+1)*(v-1)+b;f.push(S,E,m),f.push(E,M,m)}}function g(){for(let v=0;v<=t;v++)for(let b=0;b<=i;b++)l.x=v/t,l.y=b/i,d.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new ta(new cg[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Cl extends On{constructor(e){super();this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Me(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}}function sr(e){let t={};for(let n in e){t[n]={};for(let i in e[n]){let s=e[n][i];if(Bd(s))if(s.isRenderTargetTexture)$e("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null;else t[n][i]=s.clone();else if(Array.isArray(s))if(Bd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[n][i]=r}else t[n][i]=s.slice();else t[n][i]=s}}return t}function Pn(e){let t={};for(let n=0;n<e.length;n++){let i=sr(e[n]);for(let s in i)t[s]=i[s]}return t}function Bd(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function hg(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function tu(e){let t=e.getRenderTarget();if(t===null)return e.outputColorSpace;if(t.isXRRenderTarget===!0)return t.texture.colorSpace;return pt.workingColorSpace}var Wf={clone:sr,merge:Pn},ug=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class qn extends On{constructor(e){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ug,this.fragmentShader=dg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0)this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=sr(e.uniforms),this.uniformsGroups=hg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let r=this.uniforms[i].value;if(r&&r.isTexture)t.uniforms[i]={type:"t",value:r.toJSON(e).uuid};else if(r&&r.isColor)t.uniforms[i]={type:"c",value:r.getHex()};else if(r&&r.isVector2)t.uniforms[i]={type:"v2",value:r.toArray()};else if(r&&r.isVector3)t.uniforms[i]={type:"v3",value:r.toArray()};else if(r&&r.isVector4)t.uniforms[i]={type:"v4",value:r.toArray()};else if(r&&r.isMatrix3)t.uniforms[i]={type:"m3",value:r.toArray()};else if(r&&r.isMatrix4)t.uniforms[i]={type:"m4",value:r.toArray()};else t.uniforms[i]={value:r}}if(Object.keys(this.defines).length>0)t.defines=this.defines;t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)if(this.extensions[i]===!0)n[i]=!0;if(Object.keys(n).length>0)t.extensions=n;return t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new Me().setHex(i.value);break;case"v2":this.uniforms[n].value=new Te().fromArray(i.value);break;case"v3":this.uniforms[n].value=new I().fromArray(i.value);break;case"v4":this.uniforms[n].value=new bt().fromArray(i.value);break;case"m3":this.uniforms[n].value=new st().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Ee().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0)this.defines=e.defines;if(e.vertexShader!==void 0)this.vertexShader=e.vertexShader;if(e.fragmentShader!==void 0)this.fragmentShader=e.fragmentShader;if(e.glslVersion!==void 0)this.glslVersion=e.glslVersion;if(e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];if(e.lights!==void 0)this.lights=e.lights;if(e.clipping!==void 0)this.clipping=e.clipping;return this}}class nu extends qn{constructor(e){super(e);this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class dn extends On{constructor(e){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Me(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Me(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ot extends dn{constructor(e){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Te(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Me(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Me(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Me(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){if(this._anisotropy>0!==e>0)this.version++;this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){if(this._clearcoat>0!==e>0)this.version++;this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){if(this._diffuseRoughness>0!==e>0)this.version++;this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){if(this._iridescence>0!==e>0)this.version++;this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){if(this._dispersion>0!==e>0)this.version++;this._dispersion=e}get reflectivity(){return ht(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+0.4*e)/(1-0.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){if(this._retroreflectivity>0!==e>0)this.version++;this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){if(this._sheen>0!==e>0)this.version++;this._sheen=e}get transmission(){return this._transmission}set transmission(e){if(this._transmission>0!==e>0)this.version++;this._transmission=e}get iridescenceThicknessRange(){return ii('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){ii('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Il extends On{constructor(e){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Me(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Me(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class rr extends On{constructor(e){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class iu extends On{constructor(e){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Ms(e,t){if(!e||e.constructor===t)return e;if(typeof t.BYTES_PER_ELEMENT==="number")return new t(e);return Array.prototype.slice.call(e)}function Co(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function fg(e){function t(s,r){return e[s]-e[r]}let n=e.length,i=Array(n);for(let s=0;s!==n;++s)i[s]=s;return i.sort(t),i}function zd(e,t,n){let i=e.length,s=new e.constructor(i);for(let r=0,o=0;o!==i;++r){let a=n[r]*t;for(let l=0;l!==t;++l)s[o++]=e[a+l]}return s}function pg(e,t,n,i){let s=1,r=e[0];while(r!==void 0&&r[i]===void 0)r=e[s++];if(r===void 0)return;let o=r[i];if(o===void 0)return;if(Array.isArray(o))do{if(o=r[i],o!==void 0)t.push(r.time),n.push(...o);r=e[s++]}while(r!==void 0);else if(o.toArray!==void 0)do{if(o=r[i],o!==void 0)t.push(r.time),o.toArray(n,n.length);r=e[s++]}while(r!==void 0);else do{if(o=r[i],o!==void 0)t.push(r.time),n.push(o);r=e[s++]}while(r!==void 0)}class cs{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let r;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break e}r=t.length;break t}if(!(e>=s)){let o=t[1];if(e<o)n=2,s=o;for(let a=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(i=s,s=t[--n-1],e>=s)break e}r=n,n=0;break t}break n}while(n<r){let o=n+r>>>1;if(e<t[o])r=o;else n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let r=0;r!==i;++r)t[r]=n[s+r];return t}interpolate_(){throw Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}}class su extends cs{constructor(e,t,n,i){super(e,t,n,i);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(e,t,n){let i=this.parameterPositions,s=e-2,r=e+1,o=i[s],a=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case 2401:s=e,o=2*t-n;break;case 2402:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(a===void 0)switch(this.getSettings_().endingEnd){case 2401:r=e,a=2*n-t;break;case 2402:r=1,a=n+i[1]-i[0];break;default:r=e-1,a=t}let l=(n-t)*0.5,c=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(a-n),this._offsetPrev=s*c,this._offsetNext=r*c}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=e*o,l=a-o,c=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,f=(n-t)/(i-t),_=f*f,x=_*f,p=-u*x+2*u*_-u*f,g=(1+u)*x+(-1.5-2*u)*_+(-0.5+u)*f+1,v=(-1-d)*x+(1.5+d)*_+0.5*f,b=d*x-d*_;for(let S=0;S!==o;++S)s[S]=p*r[c+S]+g*r[l+S]+v*r[a+S]+b*r[h+S];return s}}class ru extends cs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=e*o,l=a-o,c=(n-t)/(i-t),h=1-c;for(let u=0;u!==o;++u)s[u]=r[l+u]*h+r[a+u]*c;return s}}class ou extends cs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class au extends cs{interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=e*o,l=a-o,c=this.inTangents,h=this.outTangents;if(!c||!h){let f=(n-t)/(i-t),_=1-f;for(let x=0;x!==o;++x)s[x]=r[l+x]*_+r[a+x]*f;return s}let u=o*2,d=e-1;for(let f=0;f!==o;++f){let _=r[l+f],x=r[a+f],p=d*u+f*2,g=h[p],v=h[p+1],b=e*u+f*2,S=c[b],E=c[b+1],M=gg(n,t,g,S,i);s[f]=Xf(M,_,v,E,x)}return s}}function Xf(e,t,n,i,s){let r=1-e;return r*r*r*t+3*r*r*e*n+3*r*e*e*i+e*e*e*s}function mg(e,t,n,i,s){let r=1-e;return 3*r*r*(n-t)+6*r*e*(i-n)+3*e*e*(s-i)}function gg(e,t,n,i,s){let r=(e-t)/(s-t);for(let o=0;o<8;o++){let a=Xf(r,t,n,i,s)-e;if(Math.abs(a)<0.0000000001)break;let l=mg(r,t,n,i,s);if(Math.abs(l)<0.0000000001)break;r=Math.max(0,Math.min(1,r-a/l))}return r}class $n{constructor(e,t,n,i){if(e===void 0)throw Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ms(t,this.TimeBufferType),this.values=Ms(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ms(e.times,Array),values:Ms(e.values,Array)};let i=e.getInterpolation();if(i!==e.DefaultInterpolation)n.interpolation=i;if(Co(e.settings))n.settings={inTangents:Ms(e.settings.inTangents,Array),outTangents:Ms(e.settings.outTangents,Array)}}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ou(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ru(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new su(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new au(this.times,this.values,this.getValueSize(),e);if(this.settings)t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents;return t}setInterpolation(e){let t;switch(e){case 2300:t=this.InterpolantFactoryMethodDiscrete;break;case 2301:t=this.InterpolantFactoryMethodLinear;break;case 2302:t=this.InterpolantFactoryMethodSmooth;break;case 2303:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(n);return $e("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302;case this.InterpolantFactoryMethodBezier:return 2303}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;if(Co(this.settings))kd(this.settings.inTangents,e),kd(this.settings.outTangents,e)}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;if(Co(this.settings))Hd(this.settings.inTangents,e),Hd(this.settings.outTangents,e)}return this}trim(e,t){let n=this.times,i=n.length,s=0,r=i-1;while(s!==i&&n[s]<e)++s;while(r!==-1&&n[r]>t)--r;if(++r,s!==0||r!==i){if(s>=r)r=Math.max(r,1),s=r-1;let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let e=!0,t=this.getValueSize();if(t-Math.floor(t)!==0)tt("KeyframeTrack: Invalid value size in track.",this),e=!1;let n=this.times,i=this.values,s=n.length;if(s===0)tt("KeyframeTrack: Track is empty.",this),e=!1;let r=null;for(let o=0;o!==s;o++){let a=n[o];if(typeof a==="number"&&isNaN(a)){tt("KeyframeTrack: Time is not a valid number.",this,o,a),e=!1;break}if(r!==null&&r>a){tt("KeyframeTrack: Out of order keys.",this,o,a,r),e=!1;break}r=a}if(i!==void 0){if(y0(i))for(let o=0,a=i.length;o!==a;++o){let l=i[o];if(isNaN(l)){tt("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===2302,s=e.length-1,r=1;for(let o=1;o<s;++o){let a=!1,l=e[o],c=e[o+1];if(l!==c&&(o!==1||l!==e[0]))if(!i){let h=o*n,u=h-n,d=h+n;for(let f=0;f!==n;++f){let _=t[h+f];if(_!==t[u+f]||_!==t[d+f]){a=!0;break}}}else a=!0;if(a){if(o!==r){e[r]=e[o];let h=o*n,u=r*n;for(let d=0;d!==n;++d)t[u+d]=t[h+d]}++r}}if(s>0){e[r]=e[s];for(let o=s*n,a=r*n,l=0;l!==n;++l)t[a+l]=t[o+l];++r}if(r!==e.length)this.times=e.slice(0,r),this.values=t.slice(0,r*n);else this.times=e,this.values=t;return this}clone(){let e=this.times.slice(),t=this.values.slice(),i=new this.constructor(this.name,e,t);if(i.createInterpolant=this.createInterpolant,Co(this.settings))i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()};return i}}function kd(e,t){for(let n=0,i=e.length;n!==i;n+=2)e[n]+=t}function Hd(e,t){for(let n=0,i=e.length;n!==i;n+=2)e[n]*=t}$n.prototype.ValueTypeName="";$n.prototype.TimeBufferType=Float32Array;$n.prototype.ValueBufferType=Float32Array;$n.prototype.DefaultInterpolation=2301;class Is extends $n{constructor(e,t,n){super(e,t,n)}}Is.prototype.ValueTypeName="bool";Is.prototype.ValueBufferType=Array;Is.prototype.DefaultInterpolation=2300;Is.prototype.InterpolantFactoryMethodLinear=void 0;Is.prototype.InterpolantFactoryMethodSmooth=void 0;class Pl extends $n{constructor(e,t,n,i){super(e,t,n,i)}}Pl.prototype.ValueTypeName="color";class Ps extends $n{constructor(e,t,n,i){super(e,t,n,i)}}Ps.prototype.ValueTypeName="number";class lu extends cs{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=(n-t)/(i-t),l=e*o;for(let c=l+o;l!==c;l+=4)wt.slerpFlat(s,0,r,l-o,r,l,a);return s}}class Ls extends $n{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new lu(this.times,this.values,this.getValueSize(),e)}}Ls.prototype.ValueTypeName="quaternion";Ls.prototype.InterpolantFactoryMethodSmooth=void 0;class Ds extends $n{constructor(e,t,n){super(e,t,n)}}Ds.prototype.ValueTypeName="string";Ds.prototype.ValueBufferType=Array;Ds.prototype.DefaultInterpolation=2300;Ds.prototype.InterpolantFactoryMethodLinear=void 0;Ds.prototype.InterpolantFactoryMethodSmooth=void 0;class or extends $n{constructor(e,t,n,i){super(e,t,n,i)}}or.prototype.ValueTypeName="vector";class Ll{constructor(e="",t=-1,n=[],i=2500){if(this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Ui(),this.userData={},this.duration<0)this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let r=0,o=n.length;r!==o;++r)t.push(xg(n[r]).scale(i));let s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s.userData=JSON.parse(e.userData||"{}"),s}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let s=0,r=n.length;s!==r;++s)t.push($n.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let s=t.length,r=[];for(let o=0;o<s;o++){let a=[],l=[];a.push((o+s-1)%s,o,(o+1)%s),l.push(0,1,0);let c=fg(a);if(a=zd(a,1,c),l=zd(l,1,c),!i&&a[0]===0)a.push(s),l.push(l[0]);r.push(new Ps(".morphTargetInfluences["+t[o].name+"]",a,l).scale(1/n))}return new this(e,-1,r)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,a=e.length;o<a;o++){let l=e[o],c=l.name.match(s);if(c&&c.length>1){let h=c[1],u=i[h];if(!u)i[h]=u=[];u.push(l)}}let r=[];for(let o in i)r.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return r}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function _g(e){switch(e.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ps;case"vector":case"vector2":case"vector3":case"vector4":return or;case"color":return Pl;case"quaternion":return Ls;case"bool":case"boolean":return Is;case"string":return Ds}throw Error("THREE.KeyframeTrack: Unsupported typeName: "+e)}function xg(e){if(e.type===void 0)throw Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=_g(e.type);if(e.times===void 0){let i=[],s=[];pg(e.keys,i,s,"value"),e.times=i,e.values=s}let n;if(t.parse!==void 0)n=t.parse(e);else n=new t(e.name,e.times,e.values,e.interpolation);if(Co(e.settings))n.settings={inTangents:Ms(e.settings.inTangents,Float32Array),outTangents:Ms(e.settings.outTangents,Float32Array)};return n}var Ii={enabled:!1,files:{},add:function(e,t){if(this.enabled===!1)return;if(Gd(e))return;this.files[e]=t},get:function(e){if(this.enabled===!1)return;if(Gd(e))return;return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function Gd(e){try{let t=e.slice(e.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch(t){return!1}}class cu{constructor(e,t,n){let i=this,s=!1,r=0,o=0,a=void 0,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(c){if(o++,s===!1){if(i.onStart!==void 0)i.onStart(c,r,o)}s=!0},this.itemEnd=function(c){if(r++,i.onProgress!==void 0)i.onProgress(c,r,o);if(r===o){if(s=!1,i.onLoad!==void 0)i.onLoad()}},this.itemError=function(c){if(i.onError!==void 0)i.onError(c)},this.resolveURL=function(c){if(c=c.normalize("NFC"),a)return a(c);return c},this.setURLModifier=function(c){return a=c,this},this.addHandler=function(c,h){return l.push(c,h),this},this.removeHandler=function(c){let h=l.indexOf(c);if(h!==-1)l.splice(h,2);return this},this.getHandler=function(c){for(let h=0,u=l.length;h<u;h+=2){let d=l[h],f=l[h+1];if(d.global)d.lastIndex=0;if(d.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){if(!this._abortController)this._abortController=new AbortController;return this._abortController}}var qf=new cu;class hs{constructor(e){if(this.manager=e!==void 0?e:qf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}}hs.DEFAULT_MATERIAL_NAME="__DEFAULT";var Qi={};class $f extends Error{constructor(e,t){super(e);this.response=t}}class na extends hs{constructor(e){super(e);this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){if(e===void 0)e="";if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=Ii.get(`file:${e}`);if(s!==void 0){this.manager.itemStart(e),setTimeout(()=>{if(t)t(s);this.manager.itemEnd(e)},0);return}if(Qi[e]!==void 0){Qi[e].push({onLoad:t,onProgress:n,onError:i});return}Qi[e]=[],Qi[e].push({onLoad:t,onProgress:n,onError:i});let r=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,a=this.responseType;fetch(r).then((l)=>{if(l.status===200||l.status===0){if(l.status===0)$e("FileLoader: HTTP Status 0 received.");if(typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let c=Qi[e],h=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=u?parseInt(u):0,f=d!==0,_=0,x=new ReadableStream({start(p){g();function g(){h.read().then(({done:v,value:b})=>{if(v)p.close();else{_+=b.byteLength;let S=new ProgressEvent("progress",{lengthComputable:f,loaded:_,total:d});for(let E=0,M=c.length;E<M;E++){let m=c[E];if(m.onProgress)m.onProgress(S)}p.enqueue(b),g()}},(v)=>{p.error(v)})}}});return new Response(x)}else throw new $f(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then((l)=>{switch(a){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then((c)=>new DOMParser().parseFromString(c,o));case"json":return l.json();default:if(o==="")return l.text();else{let h=/charset="?([^;"\s]*)"?/i.exec(o),u=h&&h[1]?h[1].toLowerCase():void 0,d=new TextDecoder(u);return l.arrayBuffer().then((f)=>d.decode(f))}}}).then((l)=>{Ii.add(`file:${e}`,l);let c=Qi[e];delete Qi[e];for(let h=0,u=c.length;h<u;h++){let d=c[h];if(d.onLoad)d.onLoad(l)}}).catch((l)=>{let c=Qi[e];if(c===void 0)throw this.manager.itemError(e),l;delete Qi[e];for(let h=0,u=c.length;h<u;h++){let d=c[h];if(d.onError)d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}var Cr=new WeakMap;class hu extends hs{constructor(e){super(e)}load(e,t,n,i){if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=this,r=Ii.get(`image:${e}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(e),setTimeout(function(){if(t)t(r);s.manager.itemEnd(e)},0);else{let h=Cr.get(r);if(h===void 0)h=[],Cr.set(r,h);h.push({onLoad:t,onError:i})}return r}let o=Dr("img");function a(){if(c(),t)t(this);let h=Cr.get(this)||[];for(let u=0;u<h.length;u++){let d=h[u];if(d.onLoad)d.onLoad(this)}Cr.delete(this),s.manager.itemEnd(e)}function l(h){if(c(),i)i(h);Ii.remove(`image:${e}`);let u=Cr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];if(f.onError)f.onError(h)}Cr.delete(this),s.manager.itemError(e),s.manager.itemEnd(e)}function c(){o.removeEventListener("load",a,!1),o.removeEventListener("error",l,!1)}if(o.addEventListener("load",a,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"){if(this.crossOrigin!==void 0)o.crossOrigin=this.crossOrigin}return Ii.add(`image:${e}`,o),s.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}}class Dl extends hs{constructor(e){super(e)}load(e,t,n,i){let s=new ln,r=new hu(this.manager);return r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(e,function(o){if(s.image=o,s.needsUpdate=!0,t!==void 0)t(s)},n,i),s}}class Xr extends Xt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super();this.isLight=!0,this.type="Light",this.color=new Me(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}}class Nl extends Xr{constructor(e,t,n){super(e,n);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Me(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}}var Uc=new Ee,Vd=new I,Wd=new I;class ia{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Te(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new Ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Zs,this._frameExtents=new Te(1,1),this._viewportCount=1,this._viewports=[new bt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Vd.setFromMatrixPosition(e.matrixWorld),t.position.copy(Vd),Wd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Wd),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){Uc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Uc,e.coordinateSystem,e.reversedDepth);let s=this._frameExtents,r=i?i.z/s.x:1,o=i?i.w/s.y:1,a=i?i.x/s.x:0,l=i?i.y/s.y:0;if(e.coordinateSystem===2001||e.reversedDepth)t.set(0.5*r,0,0,0.5*r+a,0,0.5*o,0,0.5*o+l,0,0,1,0,0,0,0,1);else t.set(0.5*r,0,0,0.5*r+a,0,0.5*o,0,0.5*o+l,0,0,0.5,0.5,0,0,0,1);t.multiply(Uc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}var el=new I,tl=new wt,Ci=new I;class Ul extends Xt{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ee,this.projectionMatrix=new Ee,this.projectionMatrixInverse=new Ee,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){if(super.updateMatrixWorld(e),this.matrixWorld.decompose(el,tl,Ci),Ci.x===1&&Ci.y===1&&Ci.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(el,tl,Ci.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let i=super.updateWorldMatrix(e,t,n);if(this.matrixWorld.decompose(el,tl,Ci),Ci.x===1&&Ci.y===1&&Ci.z===1)this.matrixWorldInverse.copy(this.matrixWorld).invert();else this.matrixWorldInverse.compose(el,tl,Ci.set(1,1,1)).invert();return i}clone(){return new this.constructor().copy(this)}}var vs=new I,Xd=new Te,qd=new Te;class vn extends Ul{constructor(e=50,t=1,n=0.1,i=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=0.5*this.getFilmHeight()/e;this.fov=Ys*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Io*0.5*this.fov);return 0.5*this.getFilmHeight()/e}getEffectiveFOV(){return Ys*2*Math.atan(Math.tan(Io*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vs.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),t.set(vs.x,vs.y).multiplyScalar(-e/vs.z),vs.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),n.set(vs.x,vs.y).multiplyScalar(-e/vs.z)}getViewSize(e,t){return this.getViewBounds(e,Xd,qd),t.subVectors(qd,Xd)}setViewOffset(e,t,n,i,s,r){if(this.aspect=e/t,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Io*0.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-0.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:a,fullHeight:l}=r;s+=r.offsetX*i/a,t-=r.offsetY*n/l,i*=r.width/a,n*=r.height/l}let o=this.filmOffset;if(o!==0)s+=e*o/this.getFilmWidth();this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);if(t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null)t.object.view=Object.assign({},this.view);return t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}class Yf extends ia{constructor(){super(new vn(50,1,0.5,500));this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Ys*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=e.distance||t.far;if(n!==t.fov||i!==t.aspect||s!==t.far)t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix();super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}}class Fl extends Xr{constructor(e,t,n=0,i=Math.PI/3,s=0,r=2){super(e,t);this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new Yf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);if(t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture)t.object.map=this.map.toJSON(e).uuid;return t.object.shadow=this.shadow.toJSON(),t}}class Zf extends ia{constructor(){super(new vn(90,1,0.5,500));this.isPointLightShadow=!0}}class qr extends Xr{constructor(e,t,n=0,i=2){super(e,t);this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Zf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}}class $r extends Ul{constructor(e=-1,t=1,n=1,i=-1,s=0.1,r=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,r){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-e,r=n+e,o=i+t,a=i-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=c*this.view.offsetY,a=o-c*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,a,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);if(t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null)t.object.view=Object.assign({},this.view);return t}}class Kf extends ia{constructor(){super(new $r(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class Ns extends Xr{constructor(e,t){super(e,t);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.shadow=new Kf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}}class Us{static extractUrlBase(e){let t=e.lastIndexOf("/");if(t===-1)return"./";return e.slice(0,t+1)}static resolveURL(e,t){if(typeof e!=="string"||e==="")return"";if(/^https?:\/\//i.test(t)&&/^\//.test(e))t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1");if(/^(https?:)?\/\//i.test(e))return e;if(/^data:.*,.*$/i.test(e))return e;if(/^blob:.*$/i.test(e))return e;return t+e}}class li extends At{constructor(){super();this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}var Fc=new WeakMap;class Ol extends hs{constructor(e){super(e);if(this.isImageBitmapLoader=!0,typeof createImageBitmap>"u")$e("ImageBitmapLoader: createImageBitmap() not supported.");if(typeof fetch>"u")$e("ImageBitmapLoader: fetch() not supported.");this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){if(e===void 0)e="";if(this.path!==void 0)e=this.path+e;e=this.manager.resolveURL(e);let s=this,r=Ii.get(`image-bitmap:${e}`);if(r!==void 0){if(s.manager.itemStart(e),r.then){r.then((l)=>{if(Fc.has(r)===!0){if(i)i(Fc.get(r));s.manager.itemError(e),s.manager.itemEnd(e)}else{if(t)t(l);s.manager.itemEnd(e)}});return}setTimeout(function(){if(t)t(r);s.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let a=fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},s.options,{colorSpaceConversion:"none"}))}).then(function(l){if(Ii.add(`image-bitmap:${e}`,l),t)t(l);return s.manager.itemEnd(e),l}).catch(function(l){if(i)i(l);Fc.set(a,l),Ii.remove(`image-bitmap:${e}`),s.manager.itemError(e),s.manager.itemEnd(e)});Ii.add(`image-bitmap:${e}`,a),s.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}var Ir=-90,Pr=1;class sa extends Xt{constructor(e,t,n){super();this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new vn(Ir,Pr,e,t);i.layers=this.layers,this.add(i);let s=new vn(Ir,Pr,e,t);s.layers=this.layers,this.add(s);let r=new vn(Ir,Pr,e,t);r.layers=this.layers,this.add(r);let o=new vn(Ir,Pr,e,t);o.layers=this.layers,this.add(o);let a=new vn(Ir,Pr,e,t);a.layers=this.layers,this.add(a);let l=new vn(Ir,Pr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,s,r,o,a]=t;for(let l of t)this.remove(l);if(e===2000)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;if(this.coordinateSystem!==e.coordinateSystem)this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem();let[s,r,o,a,l,c]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let x=!1;if(e.isWebGLRenderer===!0)x=e.state.buffers.depth.getReversed();else x=e.reversedDepthBuffer;if(e.setRenderTarget(n,0,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,s),e.setRenderTarget(n,1,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,r),e.setRenderTarget(n,2,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,o),e.setRenderTarget(n,3,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,a),e.setRenderTarget(n,4,i),x&&e.autoClear===!1)e.clearDepth();if(e.render(t,l),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,i),x&&e.autoClear===!1)e.clearDepth();e.render(t,c),e.setRenderTarget(h,u,d),e.xr.enabled=f,n.texture.needsPMREMUpdate=!0}}class uu extends vn{constructor(e=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}}var du="\\[\\]\\.:\\/",yg=new RegExp("["+du+"]","g"),fu="[^"+du+"]",vg="[^"+du.replace("\\.","")+"]",Mg=/((?:WC+[\/:])*)/.source.replace("WC",fu),Sg=/(WCOD+)?/.source.replace("WCOD",vg),bg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fu),wg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fu),Tg=new RegExp("^"+Mg+Sg+bg+wg+"$"),Eg=["material","materials","bones","map"],nl=["__proto__","constructor","prototype"];class jf{constructor(e,t,n){let i=n||Ct.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];if(i!==void 0)i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class Ct{constructor(e,t,n){this.path=t,this.parsedPath=n||Ct.parseTrackName(t),this.node=Ct.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){if(!(e&&e.isAnimationObjectGroup))return new Ct(e,t,n);else return new Ct.Composite(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(yg,"")}static parseTrackName(e){let t=Tg.exec(e);if(t===null)throw Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);if(Eg.indexOf(s)!==-1)n.nodeName=n.nodeName.substring(0,i),n.objectName=s}if(n.propertyName===null||n.propertyName.length===0)throw Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===t||o.uuid===t)return o;let a=n(o.children);if(a)return a}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,s=t.propertyIndex;if(!e)e=Ct.findNode(this.rootNode,t.nodeName),this.node=e;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){$e("PropertyBinding: No target node found for track: "+this.path+".");return}if(nl.includes(n)||nl.includes(t.objectIndex)||nl.includes(i)||nl.includes(s)){tt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){tt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){tt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let c=0;c<e.length;c++)if(e[c].name===l){l=c;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){tt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){tt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){tt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){tt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let r=e[i];if(r===void 0){let l=t.nodeName;tt("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;if(this.targetObject=e,e.isMaterial===!0)o=this.Versioning.NeedsUpdate;else if(e.isObject3D===!0)o=this.Versioning.MatrixWorldNeedsUpdate;let a=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){tt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(e.morphTargetDictionary[s]!==void 0)s=e.morphTargetDictionary[s]}if(r[s]===void 0){tt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}a=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else if(r.fromArray!==void 0&&r.toArray!==void 0)a=this.BindingType.HasFromToArray,this.resolvedProperty=r;else if(Array.isArray(r))a=this.BindingType.EntireArray,this.resolvedProperty=r;else this.propertyName=i;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}Ct.Composite=jf;Ct.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ct.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ct.prototype.GetterByBindingType=[Ct.prototype._getValue_direct,Ct.prototype._getValue_array,Ct.prototype._getValue_arrayElement,Ct.prototype._getValue_toArray];Ct.prototype.SetterByBindingTypeAndVersioning=[[Ct.prototype._setValue_direct,Ct.prototype._setValue_direct_setNeedsUpdate,Ct.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_array,Ct.prototype._setValue_array_setNeedsUpdate,Ct.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_arrayElement,Ct.prototype._setValue_arrayElement_setNeedsUpdate,Ct.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ct.prototype._setValue_fromArray,Ct.prototype._setValue_fromArray_setNeedsUpdate,Ct.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var IM=new Float32Array(1);var $d=new Ee;class Bl{constructor(e,t,n=0,i=1/0){this.ray=new rs(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new qo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){if(t.isPerspectiveCamera)this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,0.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t;else if(t.isOrthographicCamera)this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t;else tt("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return $d.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4($d),this}intersectObject(e,t=!0,n=[]){return Bc(e,this,n,t),n.sort(Yd),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)Bc(e[i],this,n,t);return n.sort(Yd),n}}function Yd(e,t){return e.distance-t.distance}function Bc(e,t,n,i){let s=!0;if(e.layers.test(t.layers)){if(e.raycast(t,n)===!1)s=!1}if(s===!0&&i===!0){let r=e.children;for(let o=0,a=r.length;o<a;o++)Bc(r[o],t,n,!0)}}class ra{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=ht(this.phi,0.000001,Math.PI-0.000001),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){if(this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0)this.theta=0,this.phi=0;else this.theta=Math.atan2(e,n),this.phi=Math.acos(ht(t/this.radius,-1,1));return this}clone(){return new this.constructor().copy(this)}}class Jf{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){if(this.elements=[1,0,0,1],e!==void 0)this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let s=this.elements;return s[0]=e,s[2]=t,s[1]=n,s[3]=i,this}}class zl extends Ni{constructor(e,t=null){super();this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(this.domElement!==null)this.disconnect();this.domElement=e}disconnect(){}dispose(){}update(){}}var ts=Ag();function Ag(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),i=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;if(c<-27)i[l]=0,i[l|256]=32768,s[l]=24,s[l|256]=24;else if(c<-14)i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1;else if(c<=15)i[l]=c+15<<10,i[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13;else if(c<128)i[l]=31744,i[l|256]=64512,s[l]=24,s[l|256]=24;else i[l]=31744,i[l|256]=64512,s[l]=13,s[l|256]=13}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;while((c&8388608)===0)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)if(l!==32)a[l]=1024;return{floatView:t,uint32View:n,baseTable:i,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function Rg(e){if(Math.abs(e)>65504)$e("DataUtils.toHalfFloat(): Value out of range.");e=ht(e,-65504,65504),ts.floatView[0]=e;let t=ts.uint32View[0],n=t>>23&511;return ts.baseTable[n]+((t&8388607)>>ts.shiftTable[n])}function Cg(e){let t=e>>10;return ts.uint32View[0]=ts.mantissaTable[ts.offsetTable[t]+(e&1023)]+ts.exponentTable[t],ts.floatView[0]}class kl{static toHalfFloat(e){return Rg(e)}static fromHalfFloat(e){return Cg(e)}}function pu(e,t,n,i){let s=Ig(i);switch(n){case 1021:return e*t;case 1028:return e*t/s.components*s.byteLength;case 1029:return e*t/s.components*s.byteLength;case 1030:return e*t*2/s.components*s.byteLength;case 1031:return e*t*2/s.components*s.byteLength;case 1022:return e*t*3/s.components*s.byteLength;case 1023:return e*t*4/s.components*s.byteLength;case 1033:return e*t*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Ig(e){switch(e){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));if(typeof window<"u")if(window.__THREE__)$e("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="188";function vp(){let e=null,t=!1,n=null,i=null;function s(r,o){i=e.requestAnimationFrame(s),n(r,o)}return{start:function(){if(t===!0)return;if(n===null)return;if(e===null)return;i=e.requestAnimationFrame(s),t=!0},stop:function(){if(e!==null)e.cancelAnimationFrame(i);t=!1},setAnimationLoop:function(r){n=r},setContext:function(r){e=r}}}function Pg(e){let t=new WeakMap;function n(l,c){let{array:h,usage:u}=l,d=h.byteLength,f=e.createBuffer();e.bindBuffer(c,f),e.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=e.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=e.HALF_FLOAT;else if(h instanceof Uint16Array)_=e.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=e.SHORT;else if(h instanceof Uint32Array)_=e.UNSIGNED_INT;else if(h instanceof Int32Array)_=e.INT;else if(h instanceof Int8Array)_=e.BYTE;else if(h instanceof Uint8Array)_=e.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=e.UNSIGNED_BYTE;else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let{array:u,updateRanges:d}=c;if(e.bindBuffer(h,l),d.length===0)e.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let _=1;_<d.length;_++){let x=d[f],p=d[_];if(p.start<=x.start+x.count+1)x.count=Math.max(x.count,p.start+p.count-x.start);else++f,d[f]=p}d.length=f+1;for(let _=0,x=d.length;_<x;_++){let p=d[_];e.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){if(l.isInterleavedBufferAttribute)l=l.data;return t.get(l)}function o(l){if(l.isInterleavedBufferAttribute)l=l.data;let c=t.get(l);if(c)e.deleteBuffer(c.buffer),t.delete(l)}function a(l,c){if(l.isInterleavedBufferAttribute)l=l.data;if(l.isGLBufferAttribute){let u=t.get(l);if(!u||u.version<l.version)t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,n(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var Lg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Dg=`#ifdef USE_ALPHAHASH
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
#endif`,Ng=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ug=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Fg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Og=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bg=`#ifdef USE_AOMAP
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
#endif`,zg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,kg=`#ifdef USE_BATCHING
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
#endif`,Hg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Gg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Vg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Wg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Xg=`#ifdef USE_IRIDESCENCE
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
#endif`,qg=`#ifdef USE_BUMPMAP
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
#endif`,$g=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Yg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Kg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Jg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Qg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,e_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,t_=`#define PI 3.141592653589793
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
} // validated`,n_=`vec3 transformedNormal = objectNormal;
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
#endif`,i_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,s_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,r_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,o_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,a_="gl_FragColor = linearToOutputTexel( gl_FragColor );",l_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,c_=`#ifdef USE_ENVMAP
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
#endif`,h_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,u_=`#ifdef USE_ENVMAP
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
#endif`,d_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,f_=`#ifdef USE_ENVMAP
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
#endif`,p_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,m_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,g_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,__=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,x_=`#ifdef USE_GRADIENTMAP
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
}`,y_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,v_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,M_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,S_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,b_=`#ifdef USE_ANISOTROPY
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
#endif`,w_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,T_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,E_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,A_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,R_=`PhysicalMaterial material;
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
#endif`,C_=`uniform sampler2D dfgLUT;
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
}`,I_=`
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
#endif`,P_=`#if defined( RE_IndirectDiffuse )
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
#endif`,L_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,D_=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,N_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,U_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,F_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,O_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,B_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,z_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,k_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,H_=`#if defined( USE_POINTS_UV )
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
#endif`,G_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,V_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,W_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,X_=`#if defined( USE_MORPHCOLORS )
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
#endif`,q_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$_=`#ifdef USE_MORPHTARGETS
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
#endif`,Y_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Z_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,K_=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,j_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,J_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Q_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,e1=`#ifdef USE_NORMALMAP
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
#endif`,t1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,n1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,i1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,s1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,r1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,o1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,a1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,l1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,c1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,h1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,u1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,d1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,f1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,p1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,m1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,g1=`float getShadowMask() {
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
}`,_1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,x1=`#ifdef USE_SKINNING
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
#endif`,y1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,v1=`#ifdef USE_SKINNING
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
#endif`,M1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,S1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,w1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,T1=`#ifdef USE_TRANSMISSION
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
#endif`,E1=`#ifdef USE_TRANSMISSION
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
#endif`,A1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,R1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,C1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,I1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,P1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,L1=`uniform sampler2D t2D;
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
}`,D1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,N1=`uniform float backgroundBlurriness;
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
}`,U1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,F1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,O1=`#include <common>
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
}`,B1=`#if DEPTH_PACKING == 3200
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
}`,z1=`#define DISTANCE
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
}`,k1=`#define DISTANCE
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
}`,H1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,G1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,V1=`uniform float scale;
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
}`,W1=`uniform vec3 diffuse;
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
}`,X1=`#include <common>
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
}`,q1=`uniform vec3 diffuse;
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
}`,$1=`#define LAMBERT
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
}`,Y1=`#define LAMBERT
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
}`,Z1=`#define MATCAP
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
}`,K1=`#define MATCAP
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
}`,j1=`#define NORMAL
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
}`,J1=`#define NORMAL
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
}`,Q1=`#define PHONG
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
}`,ex=`#define PHONG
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
}`,tx=`#define STANDARD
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
}`,nx=`#define STANDARD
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
}`,ix=`#define TOON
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
}`,sx=`#define TOON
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
}`,rx=`uniform float size;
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
}`,ox=`uniform vec3 diffuse;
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
}`,ax=`#include <common>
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
}`,lx=`uniform vec3 color;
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
}`,cx=`uniform float rotation;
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
}`,hx=`uniform vec3 diffuse;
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
}`,dt={alphahash_fragment:Lg,alphahash_pars_fragment:Dg,alphamap_fragment:Ng,alphamap_pars_fragment:Ug,alphatest_fragment:Fg,alphatest_pars_fragment:Og,aomap_fragment:Bg,aomap_pars_fragment:zg,batching_pars_vertex:kg,batching_vertex:Hg,begin_vertex:Gg,beginnormal_vertex:Vg,bsdfs:Wg,iridescence_fragment:Xg,bumpmap_pars_fragment:qg,clipping_planes_fragment:$g,clipping_planes_pars_fragment:Yg,clipping_planes_pars_vertex:Zg,clipping_planes_vertex:Kg,color_fragment:jg,color_pars_fragment:Jg,color_pars_vertex:Qg,color_vertex:e_,common:t_,defaultnormal_vertex:n_,displacementmap_pars_vertex:i_,displacementmap_vertex:s_,emissivemap_fragment:r_,emissivemap_pars_fragment:o_,colorspace_fragment:a_,colorspace_pars_fragment:l_,envmap_fragment:c_,envmap_common_pars_fragment:h_,envmap_pars_fragment:u_,envmap_pars_vertex:d_,envmap_physical_pars_fragment:b_,envmap_vertex:f_,fog_vertex:p_,fog_pars_vertex:m_,fog_fragment:g_,fog_pars_fragment:__,gradientmap_pars_fragment:x_,lightmap_pars_fragment:y_,lights_lambert_fragment:v_,lights_lambert_pars_fragment:M_,lights_pars_begin:S_,lights_toon_fragment:w_,lights_toon_pars_fragment:T_,lights_phong_fragment:E_,lights_phong_pars_fragment:A_,lights_physical_fragment:R_,lights_physical_pars_fragment:C_,lights_fragment_begin:I_,lights_fragment_maps:P_,lights_fragment_end:L_,lightprobes_pars_fragment:D_,logdepthbuf_fragment:N_,logdepthbuf_pars_fragment:U_,logdepthbuf_pars_vertex:F_,logdepthbuf_vertex:O_,map_fragment:B_,map_pars_fragment:z_,map_particle_fragment:k_,map_particle_pars_fragment:H_,metalnessmap_fragment:G_,metalnessmap_pars_fragment:V_,morphinstance_vertex:W_,morphcolor_vertex:X_,morphnormal_vertex:q_,morphtarget_pars_vertex:$_,morphtarget_vertex:Y_,normal_fragment_begin:Z_,normal_fragment_maps:K_,normal_pars_fragment:j_,normal_pars_vertex:J_,normal_vertex:Q_,normalmap_pars_fragment:e1,clearcoat_normal_fragment_begin:t1,clearcoat_normal_fragment_maps:n1,clearcoat_pars_fragment:i1,iridescence_pars_fragment:s1,opaque_fragment:r1,packing:o1,premultiplied_alpha_fragment:a1,project_vertex:l1,dithering_fragment:c1,dithering_pars_fragment:h1,roughnessmap_fragment:u1,roughnessmap_pars_fragment:d1,shadowmap_pars_fragment:f1,shadowmap_pars_vertex:p1,shadowmap_vertex:m1,shadowmask_pars_fragment:g1,skinbase_vertex:_1,skinning_pars_vertex:x1,skinning_vertex:y1,skinnormal_vertex:v1,specularmap_fragment:M1,specularmap_pars_fragment:S1,tonemapping_fragment:b1,tonemapping_pars_fragment:w1,transmission_fragment:T1,transmission_pars_fragment:E1,uv_pars_fragment:A1,uv_pars_vertex:R1,uv_vertex:C1,worldpos_vertex:I1,background_vert:P1,background_frag:L1,backgroundCube_vert:D1,backgroundCube_frag:N1,cube_vert:U1,cube_frag:F1,depth_vert:O1,depth_frag:B1,distance_vert:z1,distance_frag:k1,equirect_vert:H1,equirect_frag:G1,linedashed_vert:V1,linedashed_frag:W1,meshbasic_vert:X1,meshbasic_frag:q1,meshlambert_vert:$1,meshlambert_frag:Y1,meshmatcap_vert:Z1,meshmatcap_frag:K1,meshnormal_vert:j1,meshnormal_frag:J1,meshphong_vert:Q1,meshphong_frag:ex,meshphysical_vert:tx,meshphysical_frag:nx,meshtoon_vert:ix,meshtoon_frag:sx,points_vert:rx,points_frag:ox,shadow_vert:ax,shadow_frag:lx,sprite_vert:cx,sprite_frag:hx};class Wl extends oi{constructor(e=1,t={}){super(e,e,t);this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new bl(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Oi(5,5,5),s=new qn({name:"CubemapFromEquirect",uniforms:sr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Cn,blending:js});s.uniforms.tEquirect.value=t;let r=new nt(i,s),o=t.minFilter;if(t.minFilter===yi)t.minFilter=un;return new sa(1,10,this).update(e,r),t.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let s=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,i);e.setRenderTarget(s)}}class xu{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new sa(1,10,null),this._boxMesh=new nt(new Oi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;if(e.mapping===Js||e.mapping===ws){if(this._cubemapMaterial===null)this._cubemapMaterial=ep(this._name);n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1}else{if(this._equirectMaterial===null)this._equirectMaterial=Qf(this._name);n=this._equirectMaterial}return n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let i=this._boxMesh,s=this._cubeCamera;i.material=n,s.renderTarget=e,s.activeMipmapLevel=t;let r=e.width>>t;e.viewport.set(0,0,r,r),s.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=ep(this._name),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=Qf(this._name),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose();this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}}function Vl(e,t,n){return new Wl(e,{minFilter:yi,generateMipmaps:t,type:ri,colorSpace:Vn,depthBuffer:n})}function Zr(e,t,n){return new qn({name:e,uniforms:t,vertexShader:dt.cube_vert,fragmentShader:n,side:Cn,blending:js,depthTest:!1,depthWrite:!1})}function Qf(e){return Zr(e+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function ep(e){return Zr(e+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ux=256,tp=256,dx=512;class Mp{constructor(e){this._cubeMapGenerator=new xu(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let i=t*9-1,s=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,r=Math.min(Math.max(Wo(6/s),16),ux),o=Math.min(2*r,tp),a=2/o,l=2/r,c=Math.max(Math.sqrt(Math.max(s*s-l*l/3-a*a/6,0)),0.25*l);if(n!==null&&n.width!==r)n.dispose(),n=null;if(n===null)n=Vl(r,!1,!1),n.texture.minFilter=un;let h=this._getSourceTarget(e);if(this._blurMaterial===null)this._blurMaterial=fx();let u=this._blurMaterial.uniforms;return u.envMap.value=h.texture,u.falloff.value=-0.5/(c*c),u.level.value=Math.log2(h.width/o),u.sourceSize.value=o,u.radius.value=r>16?Math.ceil(4*c/a):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,i=e.mapping===Js||e.mapping===ws?t[0].width||t[0].image.width:t.width/8,s=Math.min(Math.max(Wo(i),tp),dx);if(this._sourceTarget!==null&&this._sourceTarget.width!==s)this._sourceTarget.dispose(),this._sourceTarget=null;if(this._sourceTarget===null)this._sourceTarget=Vl(s,!0,!1);return this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}}function fx(){return Zr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var De={common:{diffuse:{value:new Me(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new Me(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Me(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new Me(16777215)},opacity:{value:1},center:{value:new Te(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},zi={basic:{uniforms:Pn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.fog]),vertexShader:dt.meshbasic_vert,fragmentShader:dt.meshbasic_frag},lambert:{uniforms:Pn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.fog,De.lights,{emissive:{value:new Me(0)},envMapIntensity:{value:1}}]),vertexShader:dt.meshlambert_vert,fragmentShader:dt.meshlambert_frag},phong:{uniforms:Pn([De.common,De.specularmap,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.fog,De.lights,{emissive:{value:new Me(0)},specular:{value:new Me(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:dt.meshphong_vert,fragmentShader:dt.meshphong_frag},standard:{uniforms:Pn([De.common,De.envmap,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.roughnessmap,De.metalnessmap,De.fog,De.lights,{emissive:{value:new Me(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag},toon:{uniforms:Pn([De.common,De.aomap,De.lightmap,De.emissivemap,De.bumpmap,De.normalmap,De.displacementmap,De.gradientmap,De.fog,De.lights,{emissive:{value:new Me(0)}}]),vertexShader:dt.meshtoon_vert,fragmentShader:dt.meshtoon_frag},matcap:{uniforms:Pn([De.common,De.bumpmap,De.normalmap,De.displacementmap,De.fog,{matcap:{value:null}}]),vertexShader:dt.meshmatcap_vert,fragmentShader:dt.meshmatcap_frag},points:{uniforms:Pn([De.points,De.fog]),vertexShader:dt.points_vert,fragmentShader:dt.points_frag},dashed:{uniforms:Pn([De.common,De.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:dt.linedashed_vert,fragmentShader:dt.linedashed_frag},depth:{uniforms:Pn([De.common,De.displacementmap]),vertexShader:dt.depth_vert,fragmentShader:dt.depth_frag},normal:{uniforms:Pn([De.common,De.bumpmap,De.normalmap,De.displacementmap,{opacity:{value:1}}]),vertexShader:dt.meshnormal_vert,fragmentShader:dt.meshnormal_frag},sprite:{uniforms:Pn([De.sprite,De.fog]),vertexShader:dt.sprite_vert,fragmentShader:dt.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:dt.background_vert,fragmentShader:dt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:dt.backgroundCube_vert,fragmentShader:dt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:dt.cube_vert,fragmentShader:dt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:dt.equirect_vert,fragmentShader:dt.equirect_frag},distance:{uniforms:Pn([De.common,De.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:dt.distance_vert,fragmentShader:dt.distance_frag},shadow:{uniforms:Pn([De.lights,De.fog,{color:{value:new Me(0)},opacity:{value:1}}]),vertexShader:dt.shadow_vert,fragmentShader:dt.shadow_frag}};zi.physical={uniforms:Pn([zi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new st},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new Me(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new Me(0)},specularColor:{value:new Me(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag};var Hl={r:0,b:0,g:0},px=new Ee,Sp=new st;Sp.set(-1,0,0,0,1,0,0,0,1);function mx(e,t,n,i,s,r){let o=new Me(0),a=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,_=null;function x(E){let M=E.isScene===!0?E.background:null;if(M&&M.isTexture){let m=M.mapping;if((m===Js||m===ws||m===Oo||m===Bo)&&E.backgroundBlurriness>0&&M.isPMREMTexture===!1)M=p(E);else M=t.get(M)}return M}function p(E){let M=E.background,m=f.get(E);if(m===void 0)m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},f.set(E,m);let y=E.backgroundBlurriness;if(m.texture!==M||m.version!==M.pmremVersion||m.blurriness!==y){let R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;if(_===null)_=new Mp(e);if(m.renderTarget=_.fromTexture(M,y,m.renderTarget),m.texture!==M){if(m.texture!==null)m.texture.removeEventListener("dispose",m.onTextureDispose);M.addEventListener("dispose",m.onTextureDispose),m.texture=M}m.version=M.pmremVersion,m.blurriness=y}return m.renderTarget.texture}function g(E){let M=!1,m=x(E);if(m===null)b(o,a);else if(m&&m.isColor)b(m,1),M=!0;let y=e.xr.getEnvironmentBlendMode();if(y==="additive")n.buffers.color.setClear(0,0,0,1,r);else if(y==="alpha-blend")n.buffers.color.setClear(0,0,0,0,r);if(e.autoClear||M)n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)}function v(E,M){let m=x(M);if(m&&m.isCubeTexture){if(c===void 0)c=new nt(new Oi(1,1,1),new qn({name:"BackgroundCubeMaterial",uniforms:sr(zi.backgroundCube.uniforms),vertexShader:zi.backgroundCube.vertexShader,fragmentShader:zi.backgroundCube.fragmentShader,side:Cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(y,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c);if(c.material.uniforms.envMap.value=m,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(px.makeRotationFromEuler(M.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1)c.material.uniforms.backgroundRotation.value.premultiply(Sp);if(c.material.toneMapped=pt.getTransfer(m.colorSpace)!==Gt,h!==m||u!==m.version||d!==e.toneMapping)c.material.needsUpdate=!0,h=m,u=m.version,d=e.toneMapping;c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)}else if(m&&m.isTexture){if(l===void 0)l=new nt(new ir(2,2),new qn({name:"BackgroundMaterial",uniforms:sr(zi.background.uniforms),vertexShader:zi.background.vertexShader,fragmentShader:zi.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l);if(l.material.uniforms.t2D.value=m,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=pt.getTransfer(m.colorSpace)!==Gt,m.matrixAutoUpdate===!0)m.updateMatrix();if(l.material.uniforms.uvTransform.value.copy(m.matrix),h!==m||u!==m.version||d!==e.toneMapping)l.material.needsUpdate=!0,h=m,u=m.version,d=e.toneMapping;l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null)}}function b(E,M){E.getRGB(Hl,tu(e)),n.buffers.color.setClear(Hl.r,Hl.g,Hl.b,M,r)}function S(){if(c!==void 0)c.geometry.dispose(),c.material.dispose(),c=void 0;if(l!==void 0)l.geometry.dispose(),l.material.dispose(),l=void 0;if(f=new WeakMap,_!==null)_.dispose(),_=null}return{getClearColor:function(){return o},setClearColor:function(E,M=1){o.set(E),a=M,b(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(E){a=E,b(o,a)},render:g,addToRenderList:v,dispose:S}}function gx(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(A,F,N,D,G){let B=!1,O=u(A,D,N,F);if(r!==O)r=O,c(r.object);if(B=f(A,D,N,G),B)_(A,D,N,G);if(G!==null)t.update(G,e.ELEMENT_ARRAY_BUFFER);if(B||o){if(o=!1,S(A,F,N,D),G!==null)e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(G).buffer)}}function l(){return e.createVertexArray()}function c(A){return e.bindVertexArray(A)}function h(A){return e.deleteVertexArray(A)}function u(A,F,N,D){let G=D.wireframe===!0,B=i[F.id];if(B===void 0)B={},i[F.id]=B;let O=A.isInstancedMesh===!0?A.id:0,Z=B[O];if(Z===void 0)Z={},B[O]=Z;let V=Z[N.id];if(V===void 0)V={},Z[N.id]=V;let re=V[G];if(re===void 0)re=d(l()),V[G]=re;return re}function d(A){let F=[],N=[],D=[];for(let G=0;G<n;G++)F[G]=0,N[G]=0,D[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:N,attributeDivisors:D,object:A,attributes:{},index:null}}function f(A,F,N,D){let G=r.attributes,B=F.attributes,O=0,Z=N.getAttributes();for(let V in Z)if(Z[V].location>=0){let Y=G[V],Q=B[V];if(Q===void 0){if(V==="instanceMatrix"&&A.instanceMatrix)Q=A.instanceMatrix;if(V==="instanceColor"&&A.instanceColor)Q=A.instanceColor}if(Y===void 0)return!0;if(Y.attribute!==Q)return!0;if(Q&&Y.data!==Q.data)return!0;O++}if(r.attributesNum!==O)return!0;if(r.index!==D)return!0;return!1}function _(A,F,N,D){let G={},B=F.attributes,O=0,Z=N.getAttributes();for(let V in Z)if(Z[V].location>=0){let Y=B[V];if(Y===void 0){if(V==="instanceMatrix"&&A.instanceMatrix)Y=A.instanceMatrix;if(V==="instanceColor"&&A.instanceColor)Y=A.instanceColor}let Q={};if(Q.attribute=Y,Y&&Y.data)Q.data=Y.data;G[V]=Q,O++}r.attributes=G,r.attributesNum=O,r.index=D}function x(){let A=r.newAttributes;for(let F=0,N=A.length;F<N;F++)A[F]=0}function p(A){g(A,0)}function g(A,F){let{newAttributes:N,enabledAttributes:D,attributeDivisors:G}=r;if(N[A]=1,D[A]===0)e.enableVertexAttribArray(A),D[A]=1;if(G[A]!==F)e.vertexAttribDivisor(A,F),G[A]=F}function v(){let{newAttributes:A,enabledAttributes:F}=r;for(let N=0,D=F.length;N<D;N++)if(F[N]!==A[N])e.disableVertexAttribArray(N),F[N]=0}function b(A,F,N,D,G,B,O){if(O===!0)e.vertexAttribIPointer(A,F,N,G,B);else e.vertexAttribPointer(A,F,N,D,G,B)}function S(A,F,N,D){x();let G=D.attributes,B=N.getAttributes(),O=F.defaultAttributeValues;for(let Z in B){let V=B[Z];if(V.location>=0){let re=G[Z];if(re===void 0){if(Z==="instanceMatrix"&&A.instanceMatrix)re=A.instanceMatrix;if(Z==="instanceColor"&&A.instanceColor)re=A.instanceColor}if(re!==void 0){let{normalized:Y,itemSize:Q}=re,ee=t.get(re);if(ee===void 0)continue;let{buffer:H,type:he,bytesPerElement:de}=ee,fe=he===e.INT||he===e.UNSIGNED_INT||re.gpuType===Kc;if(re.isInterleavedBufferAttribute){let pe=re.data,Ge=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,xe=re.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let Ne=0;Ne<V.locationSize;Ne++)g(V.location+Ne,pe.meshPerAttribute);if(A.isInstancedMesh!==!0&&D._maxInstanceCount===void 0)D._maxInstanceCount=pe.meshPerAttribute*pe.count}else for(let Ne=0;Ne<V.locationSize;Ne++)p(V.location+Ne);e.bindBuffer(e.ARRAY_BUFFER,H);for(let Ne=0;Ne<V.locationSize;Ne++)b(V.location+Ne,Q/V.locationSize,he,Y,Ge*de,(xe+Q/V.locationSize*Ne)*de,fe)}else{if(re.isInstancedBufferAttribute){for(let pe=0;pe<V.locationSize;pe++)g(V.location+pe,re.meshPerAttribute);if(A.isInstancedMesh!==!0&&D._maxInstanceCount===void 0)D._maxInstanceCount=re.meshPerAttribute*re.count}else for(let pe=0;pe<V.locationSize;pe++)p(V.location+pe);e.bindBuffer(e.ARRAY_BUFFER,H);for(let pe=0;pe<V.locationSize;pe++)b(V.location+pe,Q/V.locationSize,he,Y,Q*de,Q/V.locationSize*pe*de,fe)}}else if(O!==void 0){let Y=O[Z];if(Y!==void 0)switch(Y.length){case 2:e.vertexAttrib2fv(V.location,Y);break;case 3:e.vertexAttrib3fv(V.location,Y);break;case 4:e.vertexAttrib4fv(V.location,Y);break;default:e.vertexAttrib1fv(V.location,Y)}}}}v()}function E(){R();for(let A in i){let F=i[A];for(let N in F){let D=F[N];for(let G in D){let B=D[G];for(let O in B)h(B[O].object),delete B[O];delete D[G]}}delete i[A]}}function M(A){if(i[A.id]===void 0)return;let F=i[A.id];for(let N in F){let D=F[N];for(let G in D){let B=D[G];for(let O in B)h(B[O].object),delete B[O];delete D[G]}}delete i[A.id]}function m(A){for(let F in i){let N=i[F];for(let D in N){let G=N[D];if(G[A.id]===void 0)continue;let B=G[A.id];for(let O in B)h(B[O].object),delete B[O];delete G[A.id]}}}function y(A){for(let F in i){let N=i[F],D=A.isInstancedMesh===!0?A.id:0,G=N[D];if(G===void 0)continue;for(let B in G){let O=G[B];for(let Z in O)h(O[Z].object),delete O[Z];delete G[B]}if(delete N[D],Object.keys(N).length===0)delete i[F]}}function R(){if(C(),o=!0,r===s)return;r=s,c(r.object)}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfObject:y,releaseStatesOfProgram:m,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function _x(e,t,n){let i;function s(l){i=l}function r(l,c){e.drawArrays(i,l,c),n.update(c,i,1)}function o(l,c,h){if(h===0)return;e.drawArraysInstanced(i,l,c,h),n.update(c,i,h)}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];n.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function xx(e,t,n,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let m=t.get("EXT_texture_filter_anisotropic");s=e.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(m){if(m!==Si&&i.convert(m)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function a(m){let y=m===ri&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));if(m!==vi&&m!==Mi&&!y&&i.convert(m)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))return!1;return!0}function l(m){if(m==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";m="mediump"}if(m==="mediump"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);if(h!==c)$e("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h;let u=n.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.logarithmicDepthBuffer===!0&&u===!1;if(n.reversedDepthBuffer===!0&&u===!1)$e("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");if(n.logarithmicDepthBuffer===!0&&u===!0)$e("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),_=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),g=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),b=e.getParameter(e.MAX_VARYING_VECTORS),S=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),E=e.getParameter(e.MAX_SAMPLES),M=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:_,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:v,maxVaryings:b,maxFragmentUniforms:S,maxSamples:E,samples:M}}function yx(e){let t=this,n=null,i=0,s=!1,r=!1,o=new ni,a=new st,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,f){let{clippingPlanes:_,clipIntersection:x,clipShadows:p}=u,g=e.get(u);if(!s||_===null||_.length===0||r&&!p)if(r)h(null);else c();else{let v=r?0:i,b=v*4,S=g.clippingState||null;l.value=S,S=h(_,d,b,f);for(let E=0;E!==b;++E)S[E]=n[E];g.clippingState=S,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){if(l.value!==n)l.value=n,l.needsUpdate=i>0;t.numPlanes=i,t.numIntersection=0}function h(u,d,f,_){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=l.value,_!==!0||p===null){let g=f+x*4,v=d.matrixWorldInverse;if(a.getNormalMatrix(v),p===null||p.length<g)p=new Float32Array(g);for(let b=0,S=f;b!==x;++b,S+=4)o.copy(u[b]).applyMatrix4(v,a),o.normal.toArray(p,S),p[S+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}var np=256,vx=3,Mx=20,bp=256,wp=16,Sx=3,bx=new I,wx=new Me;class Yr{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new xu(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=0.1,i=100,s={}){let{size:r=256,position:o=bx}=s,a=this._renderer;this._setSize(r);let l=this._allocateTarget(),c=this._getSourceTarget(!0);if(t>0)c.texture.mipmapsAutoUpdate=!1;let{autoClear:h,autoClearColor:u,autoClearDepth:d,autoClearStencil:f}=a,_=e.background;if(a.autoClear=!0,a.autoClearColor=!0,a.autoClearDepth=!0,a.autoClearStencil=!0,_===null)e.background=a.getClearColor(wx);let x=new sa(n,i,c);if(x.position.copy(o),x.update(a,e),a.autoClear=h,a.autoClearColor=u,a.autoClearDepth=d,a.autoClearStencil=f,e.background=_,t>0)c.texture.mipmapsAutoUpdate=!0,this._blur(l,t);return this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){if(this._sourceTarget!==null)this._sourceTarget.dispose();if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._ggxMaterial!==null)this._ggxMaterial.dispose();if(this._integrationMaterial!==null)this._integrationMaterial.dispose();this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(np,Wo(e))}_fromTexture(e,t){if(e.mapping===Js||e.mapping===ws)this._setSize(e.image.length===0?np:e.image[0].width||e.image[0].image.width);else this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Vl(e,!1,!1),n=Math.log2(e)-vx;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;if(n===null||n.width!==t||e&&n.depthBuffer===!1){if(n!==null)n.dispose();this._sourceTarget=Vl(t,!0,e)}return this._sourceTarget}_applyPMREM(e){if(this._ggxMaterial===null)this._ggxMaterial=Tx(),this._integrationMaterial=Ex();let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/wp);for(let r=0;r<=n;r++){let o=Yr.lodToRoughness(r,n);if(r>n-Sx)s.roughness.value=o,this._cubeMapGenerator.render(e,r,this._integrationMaterial);else{let a=o>0?Math.log2(t)+0.5*Math.log2(6/(bp*Math.pow(o,4)))+0.5:0;i.roughness.value=o,i.lodBias.value=a,this._cubeMapGenerator.render(e,r,this._ggxMaterial)}}}_blur(e,t){if(this._blurMaterial===null)this._blurMaterial=Ax();let n=this._blurMaterial,i=n.uniforms,s=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=s.texture,this._cubeMapGenerator.render(e,0,n),i.envMap.value=e.texture,this._cubeMapGenerator.render(s,0,n)}}function Tx(){return Zr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${bp}u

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
	`)}function Ex(){return Zr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:wp}},`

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
	`)}function Ax(){return Zr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Mx}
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
	`)}function Rx(e){let t=new WeakMap,n=new WeakMap,i=null;function s(d,f=!1){if(d===null||d===void 0)return null;if(f)return o(d);return r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Oo||f===Bo)if(t.has(d)){let _=t.get(d).texture;return a(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let x=new Wl(_.height);return x.fromEquirectangularTexture(e,d),t.set(d,x),d.addEventListener("dispose",c),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,_=f===Oo||f===Bo,x=f===Js||f===ws;if(_||x){let p=n.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g){if(i===null)i=new Yr(e);return p=_?i.fromEquirectangular(d,p):i.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,n.set(d,p),p.texture}else if(p!==void 0)return p.texture;else{let v=d.image;if(_&&v&&v.height>0||x&&v&&l(v)){if(i===null)i=new Yr(e);return p=_?i.fromEquirectangular(d):i.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,n.set(d,p),d.addEventListener("dispose",h),p.texture}else return null}}}return d}function a(d,f){if(f===Oo)d.mapping=Js;else if(f===Bo)d.mapping=ws;return d}function l(d){let f=0,_=6;for(let x=0;x<_;x++)if(d[x]!==void 0)f++;return f===_}function c(d){let f=d.target;f.removeEventListener("dispose",c);let _=t.get(f);if(_!==void 0)t.delete(f),_.dispose()}function h(d){let f=d.target;f.removeEventListener("dispose",h);let _=n.get(f);if(_!==void 0)n.delete(f),_.dispose()}function u(){if(t=new WeakMap,n=new WeakMap,i!==null)i.dispose(),i=null}return{get:s,dispose:u}}function Cx(e){let t={};function n(i){if(t[i]!==void 0)return t[i];let s=e.getExtension(i);return t[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);if(s===null)ii("WebGLRenderer: "+i+" extension not supported.");return s}}}function Ix(e,t,n,i){let s={},r=new WeakMap,o=new FinalizationRegistry((_)=>delete s[_]);function a(_){l(_.target)}function l(_){if(_.index!==null)t.remove(_.index);for(let p in _.attributes)t.remove(_.attributes[p]);_.removeEventListener("dispose",a),delete s[_.id],o.unregister(_);let x=r.get(_);if(x)t.remove(x),r.delete(_);if(i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0)delete _._maxInstanceCount;n.memory.geometries--}function c(_,x){if(s[x.id]!==void 0)return x;return x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),n.memory.geometries++,x}function h(_){let x=_.attributes;for(let p in x)t.update(x[p],e.ARRAY_BUFFER)}function u(_){let x=_.index,p=_.attributes.position,g=0;if(p===void 0)return;let v=x!==null?x.count:p.count-1,S=new(p.count>=65535?Zo:Yo)(Math.ceil(v/3)*6,1),E=S.array;if(x!==null){let m=x.array;g=x.version;for(let y=0,R=0;y<v;y+=3){let C=m[y+0],A=m[y+1],F=m[y+2];E[R++]=C,E[R++]=A,E[R++]=A,E[R++]=F,E[R++]=F,E[R++]=C}}else{g=p.version;for(let m=0,y=0;m<v;m+=3){let R=m+0,C=m+1,A=m+2;E[y++]=R,E[y++]=C,E[y++]=C,E[y++]=A,E[y++]=A,E[y++]=R}}S.version=g;let M=r.get(_);if(M)t.remove(M);r.set(_,S)}function d(_){let x=r.get(_);if(x){let p=_.index;if(p!==null){if(x.version<p.version)u(_)}}else u(_);return r.get(_)}function f(){for(let _ in s){let x=s[_].deref();if(x!==void 0)l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Px(e,t,n){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){e.drawElements(i,d,r,u*o),n.update(d,i,1)}function c(u,d,f){if(f===0)return;e.drawElementsInstanced(i,d,r,u*o,f),n.update(d,i,f)}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let x=0;for(let p=0;p<f;p++)x+=d[p];n.update(x,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Lx(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(n.calls++,o){case e.TRIANGLES:n.triangles+=a*(r/3);break;case e.LINES:n.lines+=a*(r/2);break;case e.LINE_STRIP:n.lines+=a*(r-1);break;case e.LINE_LOOP:n.lines+=a*r;break;case e.POINTS:n.points+=a*r;break;default:tt("WebGLInfo: Unknown draw mode:",o);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:s,update:i}}function Dx(e,t,n){let i=new WeakMap,s=new bt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let R=function(){m.dispose(),i.delete(a),a.removeEventListener("dispose",R)};if(d!==void 0)d.texture.dispose();let f=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],b=0;if(f===!0)b=1;if(_===!0)b=2;if(x===!0)b=3;let S=a.attributes.position.count*b,E=1;if(S>t.maxTextureSize)E=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize;let M=new Float32Array(S*E*4*u),m=new xl(M,S,E,u);m.type=Mi,m.needsUpdate=!0;let y=b*4;for(let C=0;C<u;C++){let A=p[C],F=g[C],N=v[C],D=S*E*4*C;for(let G=0;G<A.count;G++){let B=G*y;if(f===!0)s.fromBufferAttribute(A,G),M[D+B+0]=s.x,M[D+B+1]=s.y,M[D+B+2]=s.z,M[D+B+3]=0;if(_===!0)s.fromBufferAttribute(F,G),M[D+B+4]=s.x,M[D+B+5]=s.y,M[D+B+6]=s.z,M[D+B+7]=0;if(x===!0)s.fromBufferAttribute(N,G),M[D+B+8]=s.x,M[D+B+9]=s.y,M[D+B+10]=s.z,M[D+B+11]=N.itemSize===4?s.w:1}}d={count:u,texture:m,size:new Te(S,E)},i.set(a,d),a.addEventListener("dispose",R)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(e,"morphTexture",o.morphTexture,n);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let _=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(e,"morphTargetBaseInfluence",_),l.getUniforms().setValue(e,"morphTargetInfluences",c)}l.getUniforms().setValue(e,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(e,"morphTargetsTextureSize",d.size)}return{update:r}}function Nx(e,t,n,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h)t.update(d),r.set(d,h);if(c.isInstancedMesh){if(c.hasEventListener("dispose",l)===!1)c.addEventListener("dispose",l);if(r.get(c)!==h){if(n.update(c.instanceMatrix,e.ARRAY_BUFFER),c.instanceColor!==null)n.update(c.instanceColor,e.ARRAY_BUFFER);r.set(c,h)}}if(c.isSkinnedMesh){let f=c.skeleton;if(r.get(f)!==h)f.update(),r.set(f,h)}return d}function a(){r=new WeakMap}function l(c){let h=c.target;if(h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),n.remove(h.instanceMatrix),h.instanceColor!==null)n.remove(h.instanceColor)}return{update:o,dispose:a}}var Ux={[Wc]:"LINEAR_TONE_MAPPING",[Xc]:"REINHARD_TONE_MAPPING",[qc]:"CINEON_TONE_MAPPING",[$c]:"ACES_FILMIC_TONE_MAPPING",[Zc]:"AGX_TONE_MAPPING",[Fo]:"NEUTRAL_TONE_MAPPING",[Yc]:"CUSTOM_TONE_MAPPING"};function Fx(e,t,n,i,s,r){let o=new oi(t,n,{type:e,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new At;h.setAttribute("position",new ot([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ot([0,2,0,0,2,0],2));let u=new nu({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new nt(h,u),f=new $r(-1,1,1,-1,0,1),_=null,x=null,p=!1,g,v=null,b=[],S=!1,E=performance.now();this.setSize=function(M,m){if(o.setSize(M,m),a!==null)a.setSize(M,m);if(l!==null)l.setSize(M,m);for(let y=0;y<b.length;y++){let R=b[y];if(R.setSize)R.setSize(M,m)}},this.setEffects=function(M){b=M,S=b.length>0&&b[0].isRenderPass===!0;let{width:m,height:y}=o;if(b.length>0&&a===null)a=new oi(m,y,{type:ri,depthBuffer:!1,stencilBuffer:!1}),l=new oi(m,y,{type:ri,depthBuffer:!1,stencilBuffer:!1});let R=s===!0&&b.some((C)=>C.needsDepthTexture===!0);if(R!==(o.depthTexture!==null)){if(R===!0&&c===null){if(c=new Cs(m,y),r===!0)c.format=is,c.type=Qs}o.dispose(),o.depthTexture=R?c:null,o.resolveDepthBuffer=R,o.storeMultisampledDepthBuffer=R}for(let C=0;C<b.length;C++){let A=b[C];if(A.setSize)A.setSize(m,y);if(R&&A.needsDepthTexture===!0&&A.setDepthTexture)A.setDepthTexture(c)}},this.begin=function(M,m){if(p)return!1;if(M.toneMapping===Li&&b.length===0)return!1;if(v=m,m!==null){let{width:y,height:R}=m;if(o.width!==y||o.height!==R)this.setSize(y,R)}if(S===!1)M.setRenderTarget(o);return g=M.toneMapping,M.toneMapping=Li,!0},this.hasRenderPass=function(){return S},this.end=function(M){M.toneMapping=g,p=!0;let m=performance.now(),y=(m-E)/1000;E=m;let R=o,C=a;for(let A=0;A<b.length;A++){let F=b[A];if(F.enabled===!1)continue;if(F.render(M,C,R,y),F.needsSwap!==!1)R=C,C=C===a?l:a}if(_!==M.outputColorSpace||x!==M.toneMapping){if(_=M.outputColorSpace,x=M.toneMapping,u.defines={},pt.getTransfer(_)===Gt)u.defines.SRGB_TRANSFER="";let A=Ux[x];if(A)u.defines[A]="";u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(v),M.render(d,f),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){if(o.dispose(),a!==null)a.dispose();if(l!==null)l.dispose();if(c!==null)c.dispose();h.dispose(),u.dispose()}}var Tp=new ln,Ep=new Cs(1,1),Ap=new Tl(1),Rp=new xl,Cp=new qh,Ip=new bl,ip=[],sp=[],rp=new Float32Array(16),op=new Float32Array(9),ap=new Float32Array(4);function Kr(e,t,n){let i=e[0];if(i<=0||i>0)return e;let s=t*n,r=ip[s];if(r===void 0)r=new Float32Array(s),ip[s]=r;if(t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=n,e[o].toArray(r,a)}return r}function fn(e,t){if(e.length!==t.length)return!1;for(let n=0,i=e.length;n<i;n++)if(e[n]!==t[n])return!1;return!0}function pn(e,t){for(let n=0,i=t.length;n<i;n++)e[n]=t[n]}function Xl(e,t){let n=sp[t];if(n===void 0)n=new Int32Array(t),sp[t]=n;for(let i=0;i!==t;++i)n[i]=e.allocateTextureUnit();return n}function Ox(e,t){let n=this.cache;if(n[0]===t)return;e.uniform1f(this.addr,t),n[0]=t}function Bx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(fn(n,t))return;e.uniform2fv(this.addr,t),pn(n,t)}}function zx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else if(t.r!==void 0){if(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b}else{if(fn(n,t))return;e.uniform3fv(this.addr,t),pn(n,t)}}function kx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(fn(n,t))return;e.uniform4fv(this.addr,t),pn(n,t)}}function Hx(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(fn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),pn(n,t)}else{if(fn(n,i))return;ap.set(i),e.uniformMatrix2fv(this.addr,!1,ap),pn(n,i)}}function Gx(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(fn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),pn(n,t)}else{if(fn(n,i))return;op.set(i),e.uniformMatrix3fv(this.addr,!1,op),pn(n,i)}}function Vx(e,t){let n=this.cache,i=t.elements;if(i===void 0){if(fn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),pn(n,t)}else{if(fn(n,i))return;rp.set(i),e.uniformMatrix4fv(this.addr,!1,rp),pn(n,i)}}function Wx(e,t){let n=this.cache;if(t=Number(t),n[0]===t)return;e.uniform1i(this.addr,t),n[0]=t}function Xx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(fn(n,t))return;e.uniform2iv(this.addr,t),pn(n,t)}}function qx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else{if(fn(n,t))return;e.uniform3iv(this.addr,t),pn(n,t)}}function $x(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(fn(n,t))return;e.uniform4iv(this.addr,t),pn(n,t)}}function Yx(e,t){let n=this.cache;if(n[0]===t)return;e.uniform1ui(this.addr,t),n[0]=t}function Zx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y)e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y}else{if(fn(n,t))return;e.uniform2uiv(this.addr,t),pn(n,t)}}function Kx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z}else{if(fn(n,t))return;e.uniform3uiv(this.addr,t),pn(n,t)}}function jx(e,t){let n=this.cache;if(t.x!==void 0){if(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w}else{if(fn(n,t))return;e.uniform4uiv(this.addr,t),pn(n,t)}}function ql(e){if(e.version===0)e.compareFunction=Bh,e.needsUpdate=!0;return e}function Jx(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;let r;if(this.type===e.SAMPLER_2D_SHADOW)r=ql(Ep);else r=Tp;n.setTexture2D(t||r,s)}function Qx(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;n.setTexture3D(t||Cp,s)}function ey(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;let r;if(this.type===e.SAMPLER_CUBE_SHADOW)r=ql(Ap);else r=Ip;n.setTextureCube(t||r,s)}function ty(e,t,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)e.uniform1i(this.addr,s),i[0]=s;n.setTexture2DArray(t||Rp,s)}function ny(e){switch(e){case 5126:return Ox;case 35664:return Bx;case 35665:return zx;case 35666:return kx;case 35674:return Hx;case 35675:return Gx;case 35676:return Vx;case 5124:case 35670:return Wx;case 35667:case 35671:return Xx;case 35668:case 35672:return qx;case 35669:case 35673:return $x;case 5125:return Yx;case 36294:return Zx;case 36295:return Kx;case 36296:return jx;case 35678:case 36198:case 36298:case 36306:case 35682:return Jx;case 35679:case 36299:case 36307:return Qx;case 35680:case 36300:case 36308:case 36293:return ey;case 36289:case 36303:case 36311:case 36292:return ty}}function iy(e,t){e.uniform1fv(this.addr,t)}function sy(e,t){let n=Kr(t,this.size,2);e.uniform2fv(this.addr,n)}function ry(e,t){let n=Kr(t,this.size,3);e.uniform3fv(this.addr,n)}function oy(e,t){let n=Kr(t,this.size,4);e.uniform4fv(this.addr,n)}function ay(e,t){let n=Kr(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ly(e,t){let n=Kr(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function cy(e,t){let n=Kr(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function hy(e,t){e.uniform1iv(this.addr,t)}function uy(e,t){e.uniform2iv(this.addr,t)}function dy(e,t){e.uniform3iv(this.addr,t)}function fy(e,t){e.uniform4iv(this.addr,t)}function py(e,t){e.uniform1uiv(this.addr,t)}function my(e,t){e.uniform2uiv(this.addr,t)}function gy(e,t){e.uniform3uiv(this.addr,t)}function _y(e,t){e.uniform4uiv(this.addr,t)}function xy(e,t,n){let i=this.cache,s=t.length,r=Xl(n,s);if(!fn(i,r))e.uniform1iv(this.addr,r),pn(i,r);let o;if(this.type===e.SAMPLER_2D_SHADOW)o=ql(Ep);else o=Tp;for(let a=0;a!==s;++a)n.setTexture2D(t[a]||o,r[a])}function yy(e,t,n){let i=this.cache,s=t.length,r=Xl(n,s);if(!fn(i,r))e.uniform1iv(this.addr,r),pn(i,r);for(let o=0;o!==s;++o)n.setTexture3D(t[o]||Cp,r[o])}function vy(e,t,n){let i=this.cache,s=t.length,r=Xl(n,s);if(!fn(i,r))e.uniform1iv(this.addr,r),pn(i,r);let o;if(this.type===e.SAMPLER_CUBE_SHADOW)o=ql(Ap);else o=Ip;for(let a=0;a!==s;++a)n.setTextureCube(t[a]||o,r[a])}function My(e,t,n){let i=this.cache,s=t.length,r=Xl(n,s);if(!fn(i,r))e.uniform1iv(this.addr,r),pn(i,r);for(let o=0;o!==s;++o)n.setTexture2DArray(t[o]||Rp,r[o])}function Sy(e){switch(e){case 5126:return iy;case 35664:return sy;case 35665:return ry;case 35666:return oy;case 35674:return ay;case 35675:return ly;case 35676:return cy;case 5124:case 35670:return hy;case 35667:case 35671:return uy;case 35668:case 35672:return dy;case 35669:case 35673:return fy;case 5125:return py;case 36294:return my;case 36295:return gy;case 36296:return _y;case 35678:case 36198:case 36298:case 36306:case 35682:return xy;case 35679:case 36299:case 36307:return yy;case 35680:case 36300:case 36308:case 36293:return vy;case 36289:case 36303:case 36311:case 36292:return My}}class Pp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ny(t.type)}}class Lp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Sy(t.type)}}class Dp{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let s=0,r=i.length;s!==r;++s){let o=i[s];o.setValue(e,t[o.id],n)}}}var mu=/(\w+)(\])?(\[|\.)?/g;function lp(e,t){e.seq.push(t),e.map[t.id]=t}function by(e,t,n){let i=e.name,s=i.length;mu.lastIndex=0;while(!0){let r=mu.exec(i),o=mu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l)a=a|0;if(c===void 0||c==="["&&o+2===s){lp(n,c===void 0?new Pp(a,e,t):new Lp(a,e,t));break}else{let u=n.map[a];if(u===void 0)u=new Dp(a),lp(n,u);n=u}}}class la{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let o=e.getActiveUniform(t,r),a=e.getUniformLocation(t,o.name);by(o,a,this)}let i=[],s=[];for(let r of this.seq)if(r.type===e.SAMPLER_2D_SHADOW||r.type===e.SAMPLER_CUBE_SHADOW||r.type===e.SAMPLER_2D_ARRAY_SHADOW)i.push(r);else s.push(r);if(i.length>0)this.seq=i.concat(s)}setValue(e,t,n,i){let s=this.map[t];if(s!==void 0)s.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];if(i!==void 0)this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,r=t.length;s!==r;++s){let o=t[s],a=n[o.id];if(a.needsUpdate!==!1)o.setValue(e,a.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,s=e.length;i!==s;++i){let r=e[i];if(r.id in t)n.push(r)}return n}}function cp(e,t,n){let i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),i}var wy=37297,Ty=0;function Ey(e,t){let n=e.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,n.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${n[o]}`)}return i.join(`
`)}var hp=new st;function Ay(e){pt._getMatrix(hp,pt.workingColorSpace,e);let t=`mat3( ${hp.elements.map((n)=>n.toFixed(4))} )`;switch(pt.getTransfer(e)){case Uh:return[t,"LinearTransferOETF"];case Gt:return[t,"sRGBTransferOETF"];default:return $e("WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function up(e,t,n){let i=e.getShaderParameter(t,e.COMPILE_STATUS),r=(e.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return n.toUpperCase()+`

`+r+`

`+Ey(e.getShaderSource(t),a)}else return r}function Ry(e,t){let n=Ay(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Cy={[Wc]:"Linear",[Xc]:"Reinhard",[qc]:"Cineon",[$c]:"ACESFilmic",[Zc]:"AgX",[Fo]:"Neutral",[Yc]:"Custom"};function Iy(e,t){let n=Cy[t];if(n===void 0)return $e("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+e+"( vec3 color ) { return LinearToneMapping( color ); }";return"vec3 "+e+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var Gl=new I;function Py(){pt.getLuminanceCoefficients(Gl);let e=Gl.x.toFixed(4),t=Gl.y.toFixed(4),n=Gl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${t}, ${n} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function Ly(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(aa).join(`
`)}function Dy(e){let t=[];for(let n in e){let i=e[n];if(i===!1)continue;t.push("#define "+n+" "+i)}return t.join(`
`)}function Ny(e,t){let n={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=e.getActiveAttrib(t,s),o=r.name,a=1;if(r.type===e.FLOAT_MAT2)a=2;if(r.type===e.FLOAT_MAT3)a=3;if(r.type===e.FLOAT_MAT4)a=4;n[o]={type:r.type,location:e.getAttribLocation(t,o),locationSize:a}}return n}function aa(e){return e!==""}function dp(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function fp(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Uy=/^[ \t]*#include +<([\w\d./]+)>/gm;function _u(e){return e.replace(Uy,Fy)}function Fy(e,t){let n=dt[t];if(n===void 0)throw Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return _u(n)}var Oy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pp(e){return e.replace(Oy,By)}function By(e,t,n,i){let s="";for(let r=parseInt(t);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function mp(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`;return t}var zy={[Ks]:"SHADOWMAP_TYPE_PCF",[Ur]:"SHADOWMAP_TYPE_VSM"};function ky(e){return zy[e.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Hy={[ws]:"ENVMAP_MODE_REFRACTION"};function Gy(e){if(e.envMap===!1)return"ENVMAP_MODE_REFLECTION";return Hy[e.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Vy={[bf]:"ENVMAP_BLENDING_MULTIPLY",[wf]:"ENVMAP_BLENDING_MIX",[Tf]:"ENVMAP_BLENDING_ADD"};function Wy(e){if(e.envMap===!1)return"ENVMAP_BLENDING_NONE";return Vy[e.combine]||"ENVMAP_BLENDING_NONE"}function Xy(e,t,n,i){let s=e.getContext(),r=n.defines,o=n.vertexShader,a=n.fragmentShader,l=ky(n),c=n.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Gy(n),u=Wy(n),d=Ly(n),f=Dy(r),_=s.createProgram(),x,p,g=n.glslVersion?"#version "+n.glslVersion+`
`:"";if(n.isRawShaderMaterial){if(x=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f].filter(aa).join(`
`),x.length>0)x+=`
`;if(p=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f].filter(aa).join(`
`),p.length>0)p+=`
`}else x=[mp(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+n.diffuseRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexNormals?"#define HAS_NORMAL":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(aa).join(`
`),p=[mp(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,f,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",n.envMapPMREM?"#define ENVMAP_MAX_LOD "+n.envMapMaxLod+".0":"",n.envMapPMREM?"#define ENVMAP_SIZE "+n.envMapSize+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",n.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.retroreflection?"#define USE_RETROREFLECTION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor?"#define USE_COLOR":"",n.vertexAlphas||n.batchingColor?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==Li?"#define TONE_MAPPING":"",n.toneMapping!==Li?dt.tonemapping_pars_fragment:"",n.toneMapping!==Li?Iy("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",dt.colorspace_pars_fragment,Ry("linearToOutputTexel",n.outputColorSpace),Py(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(aa).join(`
`);if(o=_u(o),o=dp(o,n),o=fp(o,n),a=_u(a),a=dp(a,n),a=fp(a,n),o=pp(o),a=pp(a),n.isRawShaderMaterial!==!0)g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",n.glslVersion===zh?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===zh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p;let v=g+x+o,b=g+p+a,S=cp(s,s.VERTEX_SHADER,v),E=cp(s,s.FRAGMENT_SHADER,b);if(s.attachShader(_,S),s.attachShader(_,E),n.index0AttributeName!==void 0)s.bindAttribLocation(_,0,n.index0AttributeName);else if(n.hasPositionAttribute===!0)s.bindAttribLocation(_,0,"position");s.linkProgram(_);function M(C){if(e.debug.checkShaderErrors){let A=s.getProgramInfoLog(_)||"",F=s.getShaderInfoLog(S)||"",N=s.getShaderInfoLog(E)||"",D=A.trim(),G=F.trim(),B=N.trim(),O=!0,Z=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(O=!1,typeof e.debug.onShaderError==="function")e.debug.onShaderError(s,_,S,E);else{let V=up(s,S,"vertex"),re=up(s,E,"fragment");tt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+D+`
`+V+`
`+re)}else if(D!=="")$e("WebGLProgram: Program Info Log:",D);else if(G===""||B==="")Z=!1;if(Z)C.diagnostics={runnable:O,programLog:D,vertexShader:{log:G,prefix:x},fragmentShader:{log:B,prefix:p}}}s.deleteShader(S),s.deleteShader(E),m=new la(s,_),y=Ny(s,_)}let m;this.getUniforms=function(){if(m===void 0)M(this);return m};let y;this.getAttributes=function(){if(y===void 0)M(this);return y};let R=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(R===!1)R=s.getProgramParameter(_,wy);return R},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ty++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=S,this.fragmentShader=E,this}var qy=0;class Np{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);if(i.has(t)===!1)i.add(t),t.usedTimes++;if(i.has(n)===!1)i.add(n),n.usedTimes++;return this}remove(e){let t=this.materialCache.get(e);for(let n of t)if(n.usedTimes--,n.usedTimes===0)this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);if(n===void 0)n=new Set,t.set(e,n);return n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);if(n===void 0)n=new Up(e),t.set(e,n);return n}}class Up{constructor(e){this.id=qy++,this.code=e,this.usedTimes=0}}function $y(e){return e===tr||e===pl||e===ml}function Yy(e,t,n,i,s,r){let o=new qo,a=new Np,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(m){if(l.add(m),m===0)return"uv";return`uv${m}`}function _(m,y,R,C,A,F){let N=C.fog,D=A.geometry,G=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?C.environment:null,B=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,O=t.get(m.envMap||G,B),Z=d[m.type],V=i.precision;if(m.precision!==null){if(V=i.getMaxPrecision(m.precision),V!==m.precision)$e("WebGLProgram.getParameters:",m.precision,"not supported, using",V,"instead.")}let re=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Y=re!==void 0?re.length:0,Q=0;if(D.morphAttributes.position!==void 0)Q=1;if(D.morphAttributes.normal!==void 0)Q=2;if(D.morphAttributes.color!==void 0)Q=3;let ee,H,he,de;if(Z){let Re=zi[Z];ee=Re.vertexShader,H=Re.fragmentShader}else{ee=m.vertexShader,H=m.fragmentShader;let Re=a.getVertexShaderStage(m),ut=a.getFragmentShaderStage(m);a.update(m,Re,ut),he=Re.id,de=ut.id}let fe=e.getRenderTarget(),pe=e.state.buffers.depth.getReversed(),Ge=A.isInstancedMesh===!0,xe=A.isBatchedMesh===!0,Ne=!!m.map,je=!!m.matcap,ze=!!O,Qe=ze&&O.isPMREMTexture===!0,Yt=!!m.aoMap,Ht=!!m.lightMap,Ln=!!m.bumpMap&&m.wireframe===!1,Ut=!!m.normalMap,Jt=!!m.displacementMap,rn=!!m.emissiveMap,Qt=!!m.metalnessMap,Vt=!!m.roughnessMap,k=m.anisotropy>0,qt=m.clearcoat>0,yt=m.diffuseRoughness>0,en=m.dispersion>0,ae=m.retroreflectivity>0,Tt=m.iridescence>0,Je=m.sheen>0,it=m.transmission>0,_n=k&&!!m.anisotropyMap,P=qt&&!!m.clearcoatMap,w=qt&&!!m.clearcoatNormalMap,q=qt&&!!m.clearcoatRoughnessMap,ce=yt&&!!m.diffuseRoughnessMap,oe=Tt&&!!m.iridescenceMap,ue=Tt&&!!m.iridescenceThicknessMap,be=Je&&!!m.sheenColorMap,ne=Je&&!!m.sheenRoughnessMap,se=!!m.specularMap,ge=!!m.specularColorMap,Be=!!m.specularIntensityMap,U=it&&!!m.transmissionMap,ie=it&&!!m.thicknessMap,le=!!m.gradientMap,_e=!!m.alphaMap,Pe=m.alphaTest>0,Ie=!!m.alphaHash,Ce=!!m.extensions,ye=Li;if(m.toneMapped){if(fe===null||fe.isXRRenderTarget===!0)ye=e.toneMapping}let at=Qe?O.isCompressedCubeTexture?O.image[0].mipmaps:O.mipmaps:null,Xe={shaderID:Z,shaderType:m.type,shaderName:m.name,vertexShader:ee,fragmentShader:H,defines:m.defines,customVertexShaderID:he,customFragmentShaderID:de,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:V,batching:xe,batchingColor:xe&&A._colorsTexture!==null,instancing:Ge,instancingColor:Ge&&A.instanceColor!==null,instancingMorph:Ge&&A.morphTexture!==null,outputColorSpace:fe===null?e.outputColorSpace:fe.isXRRenderTarget===!0?fe.texture.colorSpace:pt.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Ne,matcap:je,envMap:ze,envMapMode:ze&&O.mapping,envMapPMREM:Qe,envMapMaxLod:Qe?at.length-1:null,envMapSize:Qe?at[0].width:null,aoMap:Yt,lightMap:Ht,bumpMap:Ln,normalMap:Ut,displacementMap:Jt,emissiveMap:rn,normalMapObjectSpace:Ut&&m.normalMapType===Df,normalMapTangentSpace:Ut&&m.normalMapType===Nh,packedNormalMap:Ut&&m.normalMapType===Nh&&$y(m.normalMap.format),metalnessMap:Qt,roughnessMap:Vt,anisotropy:k,anisotropyMap:_n,clearcoat:qt,clearcoatMap:P,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:yt,diffuseRoughnessMap:ce,dispersion:en,retroreflection:ae,iridescence:Tt,iridescenceMap:oe,iridescenceThicknessMap:ue,sheen:Je,sheenColorMap:be,sheenRoughnessMap:ne,specularMap:se,specularColorMap:ge,specularIntensityMap:Be,transmission:it,transmissionMap:U,thicknessMap:ie,gradientMap:le,opaque:m.transparent===!1&&m.blending===Uo&&m.alphaToCoverage===!1,alphaMap:_e,alphaTest:Pe,alphaHash:Ie,combine:m.combine,mapUv:Ne&&f(m.map.channel),aoMapUv:Yt&&f(m.aoMap.channel),lightMapUv:Ht&&f(m.lightMap.channel),bumpMapUv:Ln&&f(m.bumpMap.channel),normalMapUv:Ut&&f(m.normalMap.channel),displacementMapUv:Jt&&f(m.displacementMap.channel),emissiveMapUv:rn&&f(m.emissiveMap.channel),metalnessMapUv:Qt&&f(m.metalnessMap.channel),roughnessMapUv:Vt&&f(m.roughnessMap.channel),anisotropyMapUv:_n&&f(m.anisotropyMap.channel),clearcoatMapUv:P&&f(m.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&f(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ce&&f(m.diffuseRoughnessMap.channel),iridescenceMapUv:oe&&f(m.iridescenceMap.channel),iridescenceThicknessMapUv:ue&&f(m.iridescenceThicknessMap.channel),sheenColorMapUv:be&&f(m.sheenColorMap.channel),sheenRoughnessMapUv:ne&&f(m.sheenRoughnessMap.channel),specularMapUv:se&&f(m.specularMap.channel),specularColorMapUv:ge&&f(m.specularColorMap.channel),specularIntensityMapUv:Be&&f(m.specularIntensityMap.channel),transmissionMapUv:U&&f(m.transmissionMap.channel),thicknessMapUv:ie&&f(m.thicknessMap.channel),alphaMapUv:_e&&f(m.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Ut||k),vertexNormals:!!D.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:A.isPoints===!0&&!!D.attributes.uv&&(Ne||_e),fog:!!N,useFog:m.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||D.attributes.normal===void 0&&Ut===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:pe,skinning:A.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:Q,numSunLights:y.sun.length,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numSunLightShadows:y.sunShadowMap.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter((Re)=>Re.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:e.shadowMap.enabled&&R.length>0,shadowMapType:e.shadowMap.type,toneMapping:ye,decodeVideoTexture:Ne&&m.map.isVideoTexture===!0&&pt.getTransfer(m.map.colorSpace)===Gt,decodeVideoTextureEmissive:rn&&m.emissiveMap.isVideoTexture===!0&&pt.getTransfer(m.emissiveMap.colorSpace)===Gt,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===xt,flipSided:m.side===Cn,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Ce&&m.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&m.extensions.multiDraw===!0||xe)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Xe.vertexUv1s=l.has(1),Xe.vertexUv2s=l.has(2),Xe.vertexUv3s=l.has(3),l.clear(),Xe}function x(m){let y=[];if(m.shaderID)y.push(m.shaderID);else y.push(m.customVertexShaderID),y.push(m.customFragmentShaderID);if(m.defines!==void 0)for(let R in m.defines)y.push(R),y.push(m.defines[R]);if(m.isRawShaderMaterial===!1)p(y,m),g(y,m);return y.push(m.customProgramCacheKey),y.join()}function p(m,y){m.push(y.precision),m.push(y.outputColorSpace),m.push(y.envMapMode),m.push(y.envMapPMREM),m.push(y.envMapMaxLod),m.push(y.envMapSize),m.push(y.mapUv),m.push(y.alphaMapUv),m.push(y.lightMapUv),m.push(y.aoMapUv),m.push(y.bumpMapUv),m.push(y.normalMapUv),m.push(y.displacementMapUv),m.push(y.emissiveMapUv),m.push(y.metalnessMapUv),m.push(y.roughnessMapUv),m.push(y.anisotropyMapUv),m.push(y.clearcoatMapUv),m.push(y.clearcoatNormalMapUv),m.push(y.clearcoatRoughnessMapUv),m.push(y.diffuseRoughnessMapUv),m.push(y.iridescenceMapUv),m.push(y.iridescenceThicknessMapUv),m.push(y.sheenColorMapUv),m.push(y.sheenRoughnessMapUv),m.push(y.specularMapUv),m.push(y.specularColorMapUv),m.push(y.specularIntensityMapUv),m.push(y.transmissionMapUv),m.push(y.thicknessMapUv),m.push(y.combine),m.push(y.fogExp2),m.push(y.sizeAttenuation),m.push(y.morphTargetsCount),m.push(y.numSunLights),m.push(y.numDirLights),m.push(y.numPointLights),m.push(y.numSpotLights),m.push(y.numSpotLightMaps),m.push(y.numHemiLights),m.push(y.numRectAreaLights),m.push(y.numSunLightShadows),m.push(y.numDirLightShadows),m.push(y.numPointLightShadows),m.push(y.numSpotLightShadows),m.push(y.numSpotLightShadowsWithMaps),m.push(y.numLightProbeGrids),m.push(y.shadowMapType),m.push(y.toneMapping),m.push(y.numClippingPlanes),m.push(y.numClipIntersection),m.push(y.depthPacking)}function g(m,y){if(o.disableAll(),y.instancing)o.enable(0);if(y.instancingColor)o.enable(1);if(y.instancingMorph)o.enable(2);if(y.matcap)o.enable(3);if(y.envMap)o.enable(4);if(y.normalMapObjectSpace)o.enable(5);if(y.normalMapTangentSpace)o.enable(6);if(y.clearcoat)o.enable(7);if(y.iridescence)o.enable(8);if(y.alphaTest)o.enable(9);if(y.vertexColors)o.enable(10);if(y.vertexAlphas)o.enable(11);if(y.vertexUv1s)o.enable(12);if(y.vertexUv2s)o.enable(13);if(y.vertexUv3s)o.enable(14);if(y.vertexTangents)o.enable(15);if(y.anisotropy)o.enable(16);if(y.alphaHash)o.enable(17);if(y.batching)o.enable(18);if(y.dispersion)o.enable(19);if(y.retroreflection)o.enable(24);if(y.diffuseRoughness)o.enable(25);if(y.batchingColor)o.enable(20);if(y.gradientMap)o.enable(21);if(y.packedNormalMap)o.enable(22);if(y.vertexNormals)o.enable(23);if(m.push(o.mask),o.disableAll(),y.fog)o.enable(0);if(y.useFog)o.enable(1);if(y.flatShading)o.enable(2);if(y.logarithmicDepthBuffer)o.enable(3);if(y.reversedDepthBuffer)o.enable(4);if(y.skinning)o.enable(5);if(y.morphTargets)o.enable(6);if(y.morphNormals)o.enable(7);if(y.morphColors)o.enable(8);if(y.premultipliedAlpha)o.enable(9);if(y.shadowMapEnabled)o.enable(10);if(y.doubleSided)o.enable(11);if(y.flipSided)o.enable(12);if(y.useDepthPacking)o.enable(13);if(y.dithering)o.enable(14);if(y.transmission)o.enable(15);if(y.sheen)o.enable(16);if(y.opaque)o.enable(17);if(y.pointsUvs)o.enable(18);if(y.decodeVideoTexture)o.enable(19);if(y.decodeVideoTextureEmissive)o.enable(20);if(y.alphaToCoverage)o.enable(21);if(y.numLightProbeGrids>0)o.enable(22);if(y.hasPositionAttribute)o.enable(23);m.push(o.mask)}function v(m){let y=d[m.type],R;if(y){let C=zi[y];R=Wf.clone(C.uniforms)}else R=m.uniforms;return R}function b(m,y){let R=h.get(y);if(R!==void 0)++R.usedTimes;else R=new Xy(e,y,m,s),c.push(R),h.set(y,R);return R}function S(m){if(--m.usedTimes===0){let y=c.indexOf(m);c[y]=c[c.length-1],c.pop(),h.delete(m.cacheKey),m.destroy()}}function E(m){a.remove(m)}function M(){a.dispose()}return{getParameters:_,getProgramCacheKey:x,getUniforms:v,acquireProgram:b,releaseProgram:S,releaseShaderCache:E,programs:c,dispose:M}}function Zy(){let e=new WeakMap;function t(o){return e.has(o)}function n(o){let a=e.get(o);if(a===void 0)a={},e.set(o,a);return a}function i(o){e.delete(o)}function s(o,a,l){e.get(o)[a]=l}function r(){e=new WeakMap}return{has:t,get:n,remove:i,update:s,dispose:r}}function Ky(e,t){if(e.groupOrder!==t.groupOrder)return e.groupOrder-t.groupOrder;else if(e.renderOrder!==t.renderOrder)return e.renderOrder-t.renderOrder;else if(e.material.id!==t.material.id)return e.material.id-t.material.id;else if(e.materialVariant!==t.materialVariant)return e.materialVariant-t.materialVariant;else if(e.z!==t.z)return e.z-t.z;else return e.id-t.id}function gp(e,t){if(e.groupOrder!==t.groupOrder)return e.groupOrder-t.groupOrder;else if(e.renderOrder!==t.renderOrder)return e.renderOrder-t.renderOrder;else if(e.z!==t.z)return t.z-e.z;else return e.id-t.id}function _p(){let e=[],t=0,n=[],i=[],s=[];function r(){t=0,n.length=0,i.length=0,s.length=0}function o(d){let f=0;if(d.isInstancedMesh)f+=2;if(d.isSkinnedMesh)f+=1;return f}function a(d,f,_,x,p,g){let v=e[t];if(v===void 0)v={id:d.id,object:d,geometry:f,material:_,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:p,group:g},e[t]=v;else v.id=d.id,v.object=d,v.geometry=f,v.material=_,v.materialVariant=o(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=p,v.group=g;return t++,v}function l(d,f,_,x,p,g,v){if(v.reversedDepth===!0)p=-p;let b=a(d,f,_,x,p,g);if(_.transmission>0)i.push(b);else if(_.transparent===!0)s.push(b);else n.push(b)}function c(d,f,_,x,p,g){let v=a(d,f,_,x,p,g);if(_.transmission>0)i.unshift(v);else if(_.transparent===!0)s.unshift(v);else n.unshift(v)}function h(d,f){if(n.length>1)n.sort(d||Ky);if(i.length>1)i.sort(f||gp);if(s.length>1)s.sort(f||gp)}function u(){for(let d=t,f=e.length;d<f;d++){let _=e[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function jy(){let e=new WeakMap;function t(i,s){let r=e.get(i),o;if(r===void 0)o=new _p,e.set(i,[o]);else if(s>=r.length)o=new _p,r.push(o);else o=r[s];return o}function n(){e=new WeakMap}return{get:t,dispose:n}}function Jy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"SunLight":case"DirectionalLight":n={direction:new I,color:new Me};break;case"SpotLight":n={position:new I,direction:new I,color:new Me,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new I,color:new Me,distance:0,decay:0};break;case"HemisphereLight":n={direction:new I,skyColor:new Me,groundColor:new Me};break;case"RectAreaLight":n={color:new Me,position:new I,halfWidth:new I,halfHeight:new I};break}return e[t.id]=n,n}}}function Qy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"SunLight":case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te,shadowCameraNear:1,shadowCameraFar:1000};break}return e[t.id]=n,n}}}var ev=0;function tv(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function nv(e){let t=new Jy,n=Qy(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new I,r=new Ee,o=new Ee;function a(c){let h=0,u=0,d=0,f=0,_=0,x=0,p=0,g=0,v=0,b=0,S=0,E=0,M=0,m=0,y=0,R=0;c.sort(tv);for(let A=0,F=c.length;A<F;A++){let N=c[A],D=N.color,G=N.intensity,B=N.distance,O=null;if(N.shadow&&N.shadow.map)if(N.shadow.map.texture.format===tr)O=N.shadow.map.texture;else O=N.shadow.map.depthTexture||N.shadow.map.texture;if(N.isAmbientLight)h+=D.r*G,u+=D.g*G,d+=D.b*G;else if(N.isSunLight){let Z=t.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,re=n.get(N);re.shadowIntensity=V.intensity,re.shadowBias=V.bias,re.shadowNormalBias=V.normalBias,re.shadowRadius=V.radius,re.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),i.sunShadow[_]=re,i.sunShadowMap[_]=O;let Y=V.getViewportCount();for(let Q=0;Q<Y;Q++)i.sunShadowMatrix[x+Q]=V.getMatrix(Q),i.sunShadowCascade[x+Q]=V._cascadeData[Q];x+=Y,_++}i.sun[f]=Z,f++}else if(N.isDirectionalLight){let Z=t.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let V=N.shadow,re=n.get(N);re.shadowIntensity=V.intensity,re.shadowBias=V.bias,re.shadowNormalBias=V.normalBias,re.shadowRadius=V.radius,re.shadowMapSize=V.mapSize,i.directionalShadow[p]=re,i.directionalShadowMap[p]=O,i.directionalShadowMatrix[p]=N.shadow.matrix,E++}i.directional[p]=Z,p++}else if(N.isSpotLight){let Z=t.get(N);Z.position.setFromMatrixPosition(N.matrixWorld),Z.color.copy(D).multiplyScalar(G),Z.distance=B,Z.coneCos=Math.cos(N.angle),Z.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),Z.decay=N.decay,i.spot[v]=Z;let V=N.shadow;if(N.map){if(i.spotLightMap[y]=N.map,y++,V.updateMatrices(N),N.castShadow)R++}if(i.spotLightMatrix[v]=V.matrix,N.castShadow){let re=n.get(N);re.shadowIntensity=V.intensity,re.shadowBias=V.bias,re.shadowNormalBias=V.normalBias,re.shadowRadius=V.radius,re.shadowMapSize=V.mapSize,i.spotShadow[v]=re,i.spotShadowMap[v]=O,m++}v++}else if(N.isRectAreaLight){let Z=t.get(N);Z.color.copy(D).multiplyScalar(G),Z.halfWidth.set(N.width*0.5,0,0),Z.halfHeight.set(0,N.height*0.5,0),i.rectArea[b]=Z,b++}else if(N.isPointLight){let Z=t.get(N);if(Z.color.copy(N.color).multiplyScalar(N.intensity),Z.distance=N.distance,Z.decay=N.decay,N.castShadow){let V=N.shadow,re=n.get(N);re.shadowIntensity=V.intensity,re.shadowBias=V.bias,re.shadowNormalBias=V.normalBias,re.shadowRadius=V.radius,re.shadowMapSize=V.mapSize,re.shadowCameraNear=V.camera.near,re.shadowCameraFar=V.camera.far,i.pointShadow[g]=re,i.pointShadowMap[g]=O,i.pointShadowMatrix[g]=N.shadow.matrix,M++}i.point[g]=Z,g++}else if(N.isHemisphereLight){let Z=t.get(N);Z.skyColor.copy(N.color).multiplyScalar(G),Z.groundColor.copy(N.groundColor).multiplyScalar(G),i.hemi[S]=Z,S++}}if(b>0)if(e.has("OES_texture_float_linear")===!0)i.rectAreaLTC1=De.LTC_FLOAT_1,i.rectAreaLTC2=De.LTC_FLOAT_2;else i.rectAreaLTC1=De.LTC_HALF_1,i.rectAreaLTC2=De.LTC_HALF_2;i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let C=i.hash;if(C.sunLength!==f||C.directionalLength!==p||C.pointLength!==g||C.spotLength!==v||C.rectAreaLength!==b||C.hemiLength!==S||C.numSunShadows!==_||C.numDirectionalShadows!==E||C.numPointShadows!==M||C.numSpotShadows!==m||C.numSpotMaps!==y)i.sun.length=f,i.directional.length=p,i.spot.length=v,i.rectArea.length=b,i.point.length=g,i.hemi.length=S,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=x,i.sunShadowCascade.length=x,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.directionalShadowMatrix.length=E,i.pointShadow.length=M,i.pointShadowMap.length=M,i.pointShadowMatrix.length=M,i.spotShadow.length=m,i.spotShadowMap.length=m,i.spotLightMatrix.length=m+y-R,i.spotLightMap.length=y,i.numSpotLightShadowsWithMaps=R,C.sunLength=f,C.directionalLength=p,C.pointLength=g,C.spotLength=v,C.rectAreaLength=b,C.hemiLength=S,C.numSunShadows=_,C.numDirectionalShadows=E,C.numPointShadows=M,C.numSpotShadows=m,C.numSpotMaps=y,i.version=ev++}function l(c,h){let u=0,d=0,f=0,_=0,x=0,p=0,g=h.matrixWorldInverse;for(let v=0,b=c.length;v<b;v++){let S=c[v];if(S.isSunLight){let E=i.sun[u];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(g),u++}else if(S.isDirectionalLight){let E=i.directional[d];E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),d++}else if(S.isSpotLight){let E=i.spot[_];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),_++}else if(S.isRectAreaLight){let E=i.rectArea[x];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(S.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(S.width*0.5,0,0),E.halfHeight.set(0,S.height*0.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(S.isPointLight){let E=i.point[f];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){let E=i.hemi[p];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(g),p++}}}return{setup:a,setupView:l,state:i}}function xp(e){let t=new nv(e),n=[],i=[],s=[];function r(u){h.camera=u,n.length=0,i.length=0,s.length=0}function o(u){if(u.isLightProbeGrid)s.push(u);else n.push(u)}function a(u){i.push(u)}function l(){t.setup(n),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(n,u)}let h={lightsArray:n,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function iv(e){let t=new WeakMap;function n(s,r=0){let o=t.get(s),a;if(o===void 0)a=new xp(e),t.set(s,[a]);else if(r>=o.length)a=new xp(e),o.push(a);else a=o[r];return a}function i(){t=new WeakMap}return{get:n,dispose:i}}var sv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,rv=`uniform sampler2D shadow_pass;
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
}`,ov=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],av=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],yp=new Ee,oa=new I,gu=new I;function lv(e,t,n){let i=new Zs,s=new Te,r=new Te,o=new bt,a=new rr,l=new iu,c={},h=n.maxTextureSize,u={[Pi]:Cn,[Cn]:Pi,[xt]:xt},d=new qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Te},radius:{value:4}},vertexShader:sv,fragmentShader:rv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let _=new At;_.setAttribute("position",new mt(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let x=new nt(_,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ks;let g=this.type;this.render=function(M,m,y){if(p.enabled===!1)return;if(p.autoUpdate===!1&&p.needsUpdate===!1)return;if(M.length===0)return;if(this.type===rl)$e("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ks;let R=e.getRenderTarget(),C=e.getActiveCubeFace(),A=e.getActiveMipmapLevel(),F=e.state;if(F.setBlending(js),F.buffers.depth.getReversed()===!0)F.buffers.color.setClear(0,0,0,0);else F.buffers.color.setClear(1,1,1,1);F.buffers.depth.setTest(!0),F.setScissorTest(!1);let N=g!==this.type;if(N)m.traverse(function(D){if(D.material)if(Array.isArray(D.material))D.material.forEach((G)=>G.needsUpdate=!0);else D.material.needsUpdate=!0});for(let D=0,G=M.length;D<G;D++){let B=M[D],O=B.shadow;if(O===void 0){$e("WebGLShadowMap:",B,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let Z=O.getFrameExtents();if(s.multiply(Z),r.copy(O.mapSize),s.x>h||s.y>h){if(s.x>h)r.x=Math.floor(h/Z.x),s.x=r.x*Z.x,O.mapSize.x=r.x;if(s.y>h)r.y=Math.floor(h/Z.y),s.y=r.y*Z.y,O.mapSize.y=r.y}let V=e.state.buffers.depth.getReversed();if(O.camera._reversedDepth=V,O.map===null||N===!0){if(O.map!==null){if(O.map.depthTexture!==null)O.map.depthTexture.dispose(),O.map.depthTexture=null;O.map.dispose()}if(this.type===Ur){if(B.isPointLight){$e("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new oi(s.x,s.y,{format:tr,type:ri,minFilter:un,magFilter:un,generateMipmaps:!1}),O.map.texture.name=B.name+".shadowMap",O.map.depthTexture=new Cs(s.x,s.y,Mi),O.map.depthTexture.name=B.name+".shadowMapDepth",O.map.depthTexture.format=er,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=In,O.map.depthTexture.magFilter=In}else{if(B.isPointLight)O.map=new Wl(s.x),O.map.depthTexture=new Tl(s.x,Ts);else O.map=new oi(s.x,s.y),O.map.depthTexture=new Cs(s.x,s.y,Ts);if(O.map.depthTexture.name=B.name+".shadowMap",O.map.depthTexture.format=er,this.type===Ks)O.map.depthTexture.compareFunction=V?Oh:Fh,O.map.depthTexture.minFilter=un,O.map.depthTexture.magFilter=un;else O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=In,O.map.depthTexture.magFilter=In}O.camera.updateProjectionMatrix()}if(O.map.isWebGLCubeRenderTarget!==!0&&(O.map.width!==s.x||O.map.height!==s.y))O.map.setSize(s.x,s.y);let re=O.map.isWebGLCubeRenderTarget?6:O.getViewportCount();if(B.isPointLight!==!0)O.updateMatrices(B,y);let Y=(O.camera.layers.mask&4294967294)!==0?O.camera.layers:y.layers;for(let Q=0;Q<re;Q++){let ee=O.getCamera(Q);if(B.isPointLight){let{camera:H,matrix:he}=O,de=B.distance||H.far;if(de!==H.far)H.far=de,H.updateProjectionMatrix();oa.setFromMatrixPosition(B.matrixWorld),H.position.copy(oa),gu.copy(H.position),gu.add(ov[Q]),H.up.copy(av[Q]),H.lookAt(gu),H.updateMatrixWorld(),he.makeTranslation(-oa.x,-oa.y,-oa.z),yp.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),O._frustum.setFromProjectionMatrix(yp,H.coordinateSystem,H.reversedDepth)}if(O.map.isWebGLCubeRenderTarget)e.setRenderTarget(O.map,Q),e.clear();else{if(Q===0)e.setRenderTarget(O.map),e.clear();let H=O.getViewport(Q);o.set(r.x*H.x,r.y*H.y,r.x*H.z,r.y*H.w),F.viewport(o)}i=O.getFrustum(Q),S(m,y,ee,B,Y,this.type)}if(O.isPointLightShadow!==!0&&this.type===Ur)v(O,y);O.needsUpdate=!1}g=this.type,p.needsUpdate=!1,e.setRenderTarget(R,C,A)};function v(M,m){let y=t.update(x);if(d.defines.VSM_SAMPLES!==M.blurSamples)d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0;if(M.mapPass===null)M.mapPass=new oi(s.x,s.y,{format:tr,type:ri});else if(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)M.mapPass.setSize(M.map.width,M.map.height);d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,e.setRenderTarget(M.mapPass),e.clear(),e.renderBufferDirect(m,null,y,d,x,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,e.setRenderTarget(M.map),e.clear(),e.renderBufferDirect(m,null,y,f,x,null)}function b(M,m,y,R){let C=null,A=y.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(A!==void 0)C=A;else if(C=y.isPointLight===!0?l:a,e.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let F=C.uuid,N=m.uuid,D=c[F];if(D===void 0)D={},c[F]=D;let G=D[N];if(G===void 0)G=C.clone(),D[N]=G,m.addEventListener("dispose",E);C=G}if(C.visible=m.visible,C.wireframe=m.wireframe,R===Ur)C.side=m.shadowSide!==null?m.shadowSide:m.side;else C.side=m.shadowSide!==null?m.shadowSide:u[m.side];if(C.alphaMap=m.alphaMap,C.alphaTest=m.alphaToCoverage===!0?0.5:m.alphaTest,C.map=m.map,C.clipShadows=m.clipShadows,C.clippingPlanes=m.clippingPlanes,C.clipIntersection=m.clipIntersection,C.displacementMap=m.displacementMap,C.displacementScale=m.displacementScale,C.displacementBias=m.displacementBias,C.wireframeLinewidth=m.wireframeLinewidth,C.linewidth=m.linewidth,y.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let F=e.properties.get(C);F.light=y}return C}function S(M,m,y,R,C,A){if(M.visible===!1)return;if(M.layers.test(C)&&(M.isMesh||M.isLine||M.isPoints)){if((M.castShadow||M.receiveShadow&&A===Ur)&&(!M.frustumCulled||M.intersectsFrustum(i))){M.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,M.matrixWorld);let D=t.update(M),G=M.material;if(Array.isArray(G)){let B=D.groups;for(let O=0,Z=B.length;O<Z;O++){let V=B[O],re=G[V.materialIndex];if(re&&re.visible){let Y=b(M,re,R,A);M.onBeforeShadow(e,M,m,y,D,Y,V),e.renderBufferDirect(y,null,D,Y,M,V),M.onAfterShadow(e,M,m,y,D,Y,V)}}}else if(G.visible){let B=b(M,G,R,A);M.onBeforeShadow(e,M,m,y,D,B,null),e.renderBufferDirect(y,null,D,B,M,null),M.onAfterShadow(e,M,m,y,D,B,null)}}}let N=M.children;for(let D=0,G=N.length;D<G;D++)S(N[D],m,y,R,C,A)}function E(M){M.target.removeEventListener("dispose",E);for(let y in c){let R=c[y],C=M.target.uuid;if(C in R)R[C].dispose(),delete R[C]}}}function cv(e,t){function n(){let U=!1,ie=new bt,le=null,_e=new bt(0,0,0,0);return{setMask:function(Pe){if(le!==Pe&&!U)e.colorMask(Pe,Pe,Pe,Pe),le=Pe},setLocked:function(Pe){U=Pe},setClear:function(Pe,Ie,Ce,ye,at){if(at===!0)Pe*=ye,Ie*=ye,Ce*=ye;if(ie.set(Pe,Ie,Ce,ye),_e.equals(ie)===!1)e.clearColor(Pe,Ie,Ce,ye),_e.copy(ie)},reset:function(){U=!1,le=null,_e.set(-1,0,0,0)}}}function i(){let U=!1,ie=!1,le=null,_e=null,Pe=null;return{setReversed:function(Ie){if(ie!==Ie){let Ce=t.get("EXT_clip_control");if(Ie)Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT);else Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT);ie=Ie;let ye=Pe;Pe=null,this.setClear(ye)}},getReversed:function(){return ie},setTest:function(Ie){if(Ie)pe(e.DEPTH_TEST);else Ge(e.DEPTH_TEST)},setMask:function(Ie){if(le!==Ie&&!U)e.depthMask(Ie),le=Ie},setFunc:function(Ie){if(ie)Ie=Gf[Ie];if(_e!==Ie){switch(Ie){case gf:e.depthFunc(e.NEVER);break;case _f:e.depthFunc(e.ALWAYS);break;case xf:e.depthFunc(e.LESS);break;case Vc:e.depthFunc(e.LEQUAL);break;case yf:e.depthFunc(e.EQUAL);break;case vf:e.depthFunc(e.GEQUAL);break;case Mf:e.depthFunc(e.GREATER);break;case Sf:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}_e=Ie}},setLocked:function(Ie){U=Ie},setClear:function(Ie){if(Pe!==Ie){if(Pe=Ie,ie)Ie=1-Ie;e.clearDepth(Ie)}},reset:function(){U=!1,le=null,_e=null,Pe=null,ie=!1}}}function s(){let U=!1,ie=null,le=null,_e=null,Pe=null,Ie=null,Ce=null,ye=null,at=null;return{setTest:function(Xe){if(!U)if(Xe)pe(e.STENCIL_TEST);else Ge(e.STENCIL_TEST)},setMask:function(Xe){if(ie!==Xe&&!U)e.stencilMask(Xe),ie=Xe},setFunc:function(Xe,Re,ut){if(le!==Xe||_e!==Re||Pe!==ut)e.stencilFunc(Xe,Re,ut),le=Xe,_e=Re,Pe=ut},setOp:function(Xe,Re,ut){if(Ie!==Xe||Ce!==Re||ye!==ut)e.stencilOp(Xe,Re,ut),Ie=Xe,Ce=Re,ye=ut},setLocked:function(Xe){U=Xe},setClear:function(Xe){if(at!==Xe)e.clearStencil(Xe),at=Xe},reset:function(){U=!1,ie=null,le=null,_e=null,Pe=null,Ie=null,Ce=null,ye=null,at=null}}}let r=new n,o=new i,a=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,_=[],x=null,p=!1,g=null,v=null,b=null,S=null,E=null,M=null,m=null,y=new Me(0,0,0),R=0,C=!1,A=null,F=null,N=null,D=null,G=null,B=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,Z=0,V=e.getParameter(e.VERSION);if(V.indexOf("WebGL")!==-1)Z=parseFloat(/^WebGL (\d)/.exec(V)[1]),O=Z>=1;else if(V.indexOf("OpenGL ES")!==-1)Z=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),O=Z>=2;let re=null,Y={},Q=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),H=new bt().fromArray(Q),he=new bt().fromArray(ee);function de(U,ie,le,_e){let Pe=new Uint8Array(4),Ie=e.createTexture();e.bindTexture(U,Ie),e.texParameteri(U,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(U,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Ce=0;Ce<le;Ce++)if(U===e.TEXTURE_3D||U===e.TEXTURE_2D_ARRAY)e.texImage3D(ie,0,e.RGBA,1,1,_e,0,e.RGBA,e.UNSIGNED_BYTE,Pe);else e.texImage2D(ie+Ce,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Pe);return Ie}let fe={};fe[e.TEXTURE_2D]=de(e.TEXTURE_2D,e.TEXTURE_2D,1),fe[e.TEXTURE_CUBE_MAP]=de(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[e.TEXTURE_2D_ARRAY]=de(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),fe[e.TEXTURE_3D]=de(e.TEXTURE_3D,e.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),pe(e.DEPTH_TEST),o.setFunc(Vc),Ut(!1),Jt(zc),pe(e.CULL_FACE),Ht(js);function pe(U){if(h[U]!==!0)e.enable(U),h[U]=!0}function Ge(U){if(h[U]!==!1)e.disable(U),h[U]=!1}function xe(U,ie){if(U===e.FRAMEBUFFER){if(d[e.DRAW_FRAMEBUFFER]===ie&&d[e.READ_FRAMEBUFFER]===ie)return!1;return e.bindFramebuffer(e.FRAMEBUFFER,ie),d[e.DRAW_FRAMEBUFFER]=ie,d[e.READ_FRAMEBUFFER]=ie,!0}if(d[U]===ie)return!1;return e.bindFramebuffer(U,ie),d[U]=ie,!0}function Ne(U){if(U===e.FRAMEBUFFER)U=e.DRAW_FRAMEBUFFER;return d[U]||null}function je(U,ie){let le=_,_e=!1;if(U){if(le=f.get(ie),le===void 0)le=[],f.set(ie,le);let Pe=U.textures;if(le.length!==Pe.length||le[0]!==e.COLOR_ATTACHMENT0){for(let Ie=0,Ce=Pe.length;Ie<Ce;Ie++)le[Ie]=e.COLOR_ATTACHMENT0+Ie;le.length=Pe.length,_e=!0}}else if(le[0]!==e.BACK)le[0]=e.BACK,_e=!0;if(_e)e.drawBuffers(le)}function ze(U){if(x!==U)return e.useProgram(U),x=U,!0;return!1}let Qe={[Fr]:e.FUNC_ADD,[Jd]:e.FUNC_SUBTRACT,[Qd]:e.FUNC_REVERSE_SUBTRACT};Qe[ef]=e.MIN,Qe[tf]=e.MAX;let Yt={[al]:e.ZERO,[Or]:e.ONE,[nf]:e.SRC_COLOR,[rf]:e.SRC_ALPHA,[uf]:e.SRC_ALPHA_SATURATE,[cf]:e.DST_COLOR,[af]:e.DST_ALPHA,[sf]:e.ONE_MINUS_SRC_COLOR,[of]:e.ONE_MINUS_SRC_ALPHA,[hf]:e.ONE_MINUS_DST_COLOR,[lf]:e.ONE_MINUS_DST_ALPHA,[df]:e.CONSTANT_COLOR,[ff]:e.ONE_MINUS_CONSTANT_COLOR,[pf]:e.CONSTANT_ALPHA,[mf]:e.ONE_MINUS_CONSTANT_ALPHA};function Ht(U,ie,le,_e,Pe,Ie,Ce,ye,at,Xe){if(U===js){if(p===!0)Ge(e.BLEND),p=!1;return}if(p===!1)pe(e.BLEND),p=!0;if(U!==ol){if(U!==g||Xe!==C){if(v!==Fr||E!==Fr)e.blendEquation(e.FUNC_ADD),v=Fr,E=Fr;if(Xe)switch(U){case Uo:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case kc:e.blendFunc(e.ONE,e.ONE);break;case Hc:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Gc:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:tt("WebGLState: Invalid blending: ",U);break}else switch(U){case Uo:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case kc:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case Hc:tt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Gc:tt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:tt("WebGLState: Invalid blending: ",U);break}b=null,S=null,M=null,m=null,y.set(0,0,0),R=0,g=U,C=Xe}return}if(Pe=Pe||ie,Ie=Ie||le,Ce=Ce||_e,ie!==v||Pe!==E)e.blendEquationSeparate(Qe[ie],Qe[Pe]),v=ie,E=Pe;if(le!==b||_e!==S||Ie!==M||Ce!==m)e.blendFuncSeparate(Yt[le],Yt[_e],Yt[Ie],Yt[Ce]),b=le,S=_e,M=Ie,m=Ce;if(ye.equals(y)===!1||at!==R)e.blendColor(ye.r,ye.g,ye.b,at),y.copy(ye),R=at;g=U,C=!1}function Ln(U,ie){U.side===xt?Ge(e.CULL_FACE):pe(e.CULL_FACE);let le=U.side===Cn;if(ie)le=!le;Ut(le),U.blending===Uo&&U.transparent===!1?Ht(js):Ht(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let _e=U.stencilWrite;if(a.setTest(_e),_e)a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass);Qt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?pe(e.SAMPLE_ALPHA_TO_COVERAGE):Ge(e.SAMPLE_ALPHA_TO_COVERAGE)}function Ut(U){if(A!==U){if(U)e.frontFace(e.CW);else e.frontFace(e.CCW);A=U}}function Jt(U){if(U!==Kd){if(pe(e.CULL_FACE),U!==F)if(U===zc)e.cullFace(e.BACK);else if(U===jd)e.cullFace(e.FRONT);else e.cullFace(e.FRONT_AND_BACK)}else Ge(e.CULL_FACE);F=U}function rn(U){if(U!==N){if(O)e.lineWidth(U);N=U}}function Qt(U,ie,le){if(U){if(pe(e.POLYGON_OFFSET_FILL),D!==ie||G!==le){if(D=ie,G=le,o.getReversed())ie=-ie,le=-le;e.polygonOffset(ie,le)}}else Ge(e.POLYGON_OFFSET_FILL)}function Vt(U){if(U)pe(e.SCISSOR_TEST);else Ge(e.SCISSOR_TEST)}function k(U){if(U===void 0)U=e.TEXTURE0+B-1;if(re!==U)e.activeTexture(U),re=U}function qt(U,ie,le){if(le===void 0)if(re===null)le=e.TEXTURE0+B-1;else le=re;let _e=Y[le];if(_e===void 0)_e={type:void 0,texture:void 0},Y[le]=_e;if(_e.type!==U||_e.texture!==ie){if(re!==le)e.activeTexture(le),re=le;e.bindTexture(U,ie||fe[U]),_e.type=U,_e.texture=ie}}function yt(){let U=Y[re];if(U!==void 0&&U.type!==void 0)e.bindTexture(U.type,null),U.type=void 0,U.texture=void 0}function en(){try{e.compressedTexImage2D(...arguments)}catch(U){tt("WebGLState:",U)}}function ae(){try{e.compressedTexImage3D(...arguments)}catch(U){tt("WebGLState:",U)}}function Tt(){try{e.texSubImage2D(...arguments)}catch(U){tt("WebGLState:",U)}}function Je(){try{e.texSubImage3D(...arguments)}catch(U){tt("WebGLState:",U)}}function it(){try{e.compressedTexSubImage2D(...arguments)}catch(U){tt("WebGLState:",U)}}function _n(){try{e.compressedTexSubImage3D(...arguments)}catch(U){tt("WebGLState:",U)}}function P(){try{e.texStorage2D(...arguments)}catch(U){tt("WebGLState:",U)}}function w(){try{e.texStorage3D(...arguments)}catch(U){tt("WebGLState:",U)}}function q(){try{e.texImage2D(...arguments)}catch(U){tt("WebGLState:",U)}}function ce(){try{e.texImage3D(...arguments)}catch(U){tt("WebGLState:",U)}}function oe(U){if(u[U]!==void 0)return u[U];else return e.getParameter(U)}function ue(U,ie){if(u[U]!==ie)e.pixelStorei(U,ie),u[U]=ie}function be(U){if(H.equals(U)===!1)e.scissor(U.x,U.y,U.z,U.w),H.copy(U)}function ne(U){if(he.equals(U)===!1)e.viewport(U.x,U.y,U.z,U.w),he.copy(U)}function se(U,ie){let le=c.get(ie);if(le===void 0)le=new WeakMap,c.set(ie,le);let _e=le.get(U);if(_e===void 0)_e=e.getUniformBlockIndex(ie,U.name),e.uniformBlockBinding(ie,_e,_e),le.set(U,_e)}function ge(U,ie,le){let Pe=c.get(ie).get(U);if(l[Pe]!==le)e.bindBufferBase(e.UNIFORM_BUFFER,Pe,le),l[Pe]=le}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),h={},u={},re=null,Y={},d={},l={},f=new WeakMap,_=[],x=null,p=!1,g=null,v=null,b=null,S=null,E=null,M=null,m=null,y=new Me(0,0,0),R=0,C=!1,A=null,F=null,N=null,D=null,G=null,H.set(0,0,e.canvas.width,e.canvas.height),he.set(0,0,e.canvas.width,e.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:pe,disable:Ge,bindFramebuffer:xe,getBoundFramebuffer:Ne,drawBuffers:je,useProgram:ze,setBlending:Ht,setMaterial:Ln,setFlipSided:Ut,setCullFace:Jt,setLineWidth:rn,setPolygonOffset:Qt,setScissorTest:Vt,activeTexture:k,bindTexture:qt,unbindTexture:yt,compressedTexImage2D:en,compressedTexImage3D:ae,texImage2D:q,texImage3D:ce,pixelStorei:ue,getParameter:oe,updateUBOMapping:se,uniformBlockBinding:ge,texStorage2D:P,texStorage3D:w,texSubImage2D:Tt,texSubImage3D:Je,compressedTexSubImage2D:it,compressedTexSubImage3D:_n,scissor:be,viewport:ne,reset:Be}}function hv(e,t,n,i,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Te,h=new WeakMap,u=new Set,d,f=new WeakMap,_=new Set,x=new FinalizationRegistry((P)=>_.delete(P)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(P){}function g(P,w){return p?new OffscreenCanvas(P,w):Dr("canvas")}function v(P,w,q){let ce=1,oe=_n(P);if(oe.width>q||oe.height>q)ce=q/Math.max(oe.width,oe.height);if(ce<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let ue=Math.floor(ce*oe.width),be=Math.floor(ce*oe.height);if(d===void 0)d=g(ue,be);let ne=w?g(ue,be):d;return ne.width=ue,ne.height=be,ne.getContext("2d").drawImage(P,0,0,ue,be),$e("WebGLRenderer: Texture has been resized from ("+oe.width+"x"+oe.height+") to ("+ue+"x"+be+")."),ne}else{if("data"in P)$e("WebGLRenderer: Image in DataTexture is too big ("+oe.width+"x"+oe.height+").");return P}return P}function b(P){if(P.type===Mi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1))return!1;return P.generateMipmaps}function S(P){e.generateMipmap(P)}function E(P){if(P.isWebGLCubeRenderTarget)return e.TEXTURE_CUBE_MAP;if(P.isWebGL3DRenderTarget)return e.TEXTURE_3D;if(P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture)return e.TEXTURE_2D_ARRAY;return e.TEXTURE_2D}function M(P,w,q,ce,oe,ue=!1){if(P!==null){if(e[P]!==void 0)return e[P];$e("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let be;if(ce){if(be=t.get("EXT_texture_norm16"),!be)$e("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension")}let ne=w;if(w===e.RED){if(q===e.FLOAT)ne=e.R32F;if(q===e.HALF_FLOAT)ne=e.R16F;if(q===e.UNSIGNED_BYTE)ne=e.R8;if(q===e.UNSIGNED_SHORT&&be)ne=be.R16_EXT;if(q===e.SHORT&&be)ne=be.R16_SNORM_EXT}if(w===e.RED_INTEGER){if(q===e.UNSIGNED_BYTE)ne=e.R8UI;if(q===e.UNSIGNED_SHORT)ne=e.R16UI;if(q===e.UNSIGNED_INT)ne=e.R32UI;if(q===e.BYTE)ne=e.R8I;if(q===e.SHORT)ne=e.R16I;if(q===e.INT)ne=e.R32I}if(w===e.RG){if(q===e.FLOAT)ne=e.RG32F;if(q===e.HALF_FLOAT)ne=e.RG16F;if(q===e.UNSIGNED_BYTE)ne=e.RG8;if(q===e.UNSIGNED_SHORT&&be)ne=be.RG16_EXT;if(q===e.SHORT&&be)ne=be.RG16_SNORM_EXT}if(w===e.RG_INTEGER){if(q===e.UNSIGNED_BYTE)ne=e.RG8UI;if(q===e.UNSIGNED_SHORT)ne=e.RG16UI;if(q===e.UNSIGNED_INT)ne=e.RG32UI;if(q===e.BYTE)ne=e.RG8I;if(q===e.SHORT)ne=e.RG16I;if(q===e.INT)ne=e.RG32I}if(w===e.RGB_INTEGER){if(q===e.UNSIGNED_BYTE)ne=e.RGB8UI;if(q===e.UNSIGNED_SHORT)ne=e.RGB16UI;if(q===e.UNSIGNED_INT)ne=e.RGB32UI;if(q===e.BYTE)ne=e.RGB8I;if(q===e.SHORT)ne=e.RGB16I;if(q===e.INT)ne=e.RGB32I}if(w===e.RGBA_INTEGER){if(q===e.UNSIGNED_BYTE)ne=e.RGBA8UI;if(q===e.UNSIGNED_SHORT)ne=e.RGBA16UI;if(q===e.UNSIGNED_INT)ne=e.RGBA32UI;if(q===e.BYTE)ne=e.RGBA8I;if(q===e.SHORT)ne=e.RGBA16I;if(q===e.INT)ne=e.RGBA32I}if(w===e.RGB){if(q===e.UNSIGNED_SHORT&&be)ne=be.RGB16_EXT;if(q===e.SHORT&&be)ne=be.RGB16_SNORM_EXT;if(q===e.UNSIGNED_INT_5_9_9_9_REV)ne=e.RGB9_E5;if(q===e.UNSIGNED_INT_10F_11F_11F_REV)ne=e.R11F_G11F_B10F}if(w===e.RGBA){let se=ue?Uh:pt.getTransfer(oe);if(q===e.FLOAT)ne=e.RGBA32F;if(q===e.HALF_FLOAT)ne=e.RGBA16F;if(q===e.UNSIGNED_BYTE)ne=se===Gt?e.SRGB8_ALPHA8:e.RGBA8;if(q===e.UNSIGNED_SHORT&&be)ne=be.RGBA16_EXT;if(q===e.SHORT&&be)ne=be.RGBA16_SNORM_EXT;if(q===e.UNSIGNED_SHORT_4_4_4_4)ne=e.RGBA4;if(q===e.UNSIGNED_SHORT_5_5_5_1)ne=e.RGB5_A1}if(ne===e.R16F||ne===e.R32F||ne===e.RG16F||ne===e.RG32F||ne===e.RGBA16F||ne===e.RGBA32F)t.get("EXT_color_buffer_float");return ne}function m(P,w){let q;if(P){if(w===null||w===Ts||w===Qs)q=e.DEPTH24_STENCIL8;else if(w===Mi)q=e.DEPTH32F_STENCIL8;else if(w===ko)q=e.DEPTH24_STENCIL8,$e("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(w===null||w===Ts||w===Qs)q=e.DEPTH_COMPONENT24;else if(w===Mi)q=e.DEPTH_COMPONENT32F;else if(w===ko)q=e.DEPTH_COMPONENT16;return q}function y(P,w){if(b(P)===!0||P.isFramebufferTexture&&P.minFilter!==In&&P.minFilter!==un)return Math.log2(Math.max(w.width,w.height))+1;else if(P.mipmaps.length>0)return P.mipmaps.length;else if(P.isCompressedTexture&&Array.isArray(P.image))return w.mipmaps.length;else return 1}function R(P){let w=new WeakRef(P);i.get(P).__ref=w,_.add(w),x.register(P,w,w)}function C(P){let w=i.get(P).__ref;if(w===void 0)return;_.delete(w),x.unregister(w)}function A(P){N(P.target)}function F(P){D(P.target)}function N(P){if(P.removeEventListener("dispose",A),C(P),B(P),P.isVideoTexture)h.delete(P);if(P.isHTMLTexture)u.delete(P)}function D(P){P.removeEventListener("dispose",F),C(P),Z(P)}function G(){for(let P of _){let w=P.deref();if(w===void 0)continue;if(w.isRenderTarget===!0)D(w);else N(w)}_.clear(),u.clear()}function B(P){let w=i.get(P);if(w.__webglInit===void 0)return;let q=P.source,ce=f.get(q);if(ce){let oe=ce[w.__cacheKey];if(oe.usedTimes--,oe.usedTimes===0)O(P);if(Object.keys(ce).length===0)f.delete(q)}i.remove(P)}function O(P){let w=i.get(P);e.deleteTexture(w.__webglTexture);let q=P.source,ce=f.get(q);delete ce[w.__cacheKey],o.memory.textures--}function Z(P){let w=i.get(P);if(w.__depthDisposeCallback)w.__depthDisposeCallback();let q=P.depthTexture;if(q&&q.renderTarget===P)N(q);if(P.isWebGLCubeRenderTarget)for(let oe=0;oe<6;oe++){if(Array.isArray(w.__webglFramebuffer[oe]))for(let ue=0;ue<w.__webglFramebuffer[oe].length;ue++)e.deleteFramebuffer(w.__webglFramebuffer[oe][ue]);else e.deleteFramebuffer(w.__webglFramebuffer[oe]);if(w.__webglDepthbuffer)e.deleteRenderbuffer(w.__webglDepthbuffer[oe])}else{if(Array.isArray(w.__webglFramebuffer))for(let oe=0;oe<w.__webglFramebuffer.length;oe++)e.deleteFramebuffer(w.__webglFramebuffer[oe]);else e.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer)e.deleteRenderbuffer(w.__webglDepthbuffer);if(w.__webglMultisampledFramebuffer)e.deleteFramebuffer(w.__webglMultisampledFramebuffer);if(w.__webglColorRenderbuffer){for(let oe=0;oe<w.__webglColorRenderbuffer.length;oe++)if(w.__webglColorRenderbuffer[oe])e.deleteRenderbuffer(w.__webglColorRenderbuffer[oe])}if(w.__webglDepthRenderbuffer)e.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let ce=P.textures;for(let oe=0,ue=ce.length;oe<ue;oe++){let be=i.get(ce[oe]);if(be.__webglTexture)e.deleteTexture(be.__webglTexture),o.memory.textures--;i.remove(ce[oe])}i.remove(P)}let V=0;function re(){V=0}function Y(){return V}function Q(P){V=P}function ee(){let P=V;if(P>=s.maxTextures)$e("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures);return V+=1,P}function H(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.mipmapsAutoUpdate),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function he(P,w){let q=i.get(P);if(P.isVideoTexture)Je(P);if(P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&q.__version!==P.version){let ce=P.image;if(ce===null)$e("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)$e("WebGLRenderer: Texture marked for update but image is incomplete");else{Ht(q,P,w);return}}else if(P.isExternalTexture)q.__webglTexture=P.sourceTexture?P.sourceTexture:null;n.bindTexture(e.TEXTURE_2D,q.__webglTexture,e.TEXTURE0+w)}function de(P,w){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){Ht(q,P,w);return}else if(P.isExternalTexture)q.__webglTexture=P.sourceTexture?P.sourceTexture:null;n.bindTexture(e.TEXTURE_2D_ARRAY,q.__webglTexture,e.TEXTURE0+w)}function fe(P,w){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){Ht(q,P,w);return}n.bindTexture(e.TEXTURE_3D,q.__webglTexture,e.TEXTURE0+w)}function pe(P,w){let q=i.get(P);if(P.version>0&&q.__version!==P.version){Ln(q,P,w);return}n.bindTexture(e.TEXTURE_CUBE_MAP,q.__webglTexture,e.TEXTURE0+w)}let Ge={[Di]:e.REPEAT,[Br]:e.CLAMP_TO_EDGE,[ll]:e.MIRRORED_REPEAT},xe={[In]:e.NEAREST,[zr]:e.NEAREST_MIPMAP_NEAREST,[zo]:e.NEAREST_MIPMAP_LINEAR,[un]:e.LINEAR,[cl]:e.LINEAR_MIPMAP_NEAREST,[yi]:e.LINEAR_MIPMAP_LINEAR},Ne={[Nf]:e.NEVER,[Bh]:e.ALWAYS,[Uf]:e.LESS,[Fh]:e.LEQUAL,[Ff]:e.EQUAL,[Oh]:e.GEQUAL,[Of]:e.GREATER,[Bf]:e.NOTEQUAL};function je(P,w){let{magFilter:q,minFilter:ce}=w;if(w.type===Mi&&w.format!==er&&w.format!==is&&t.has("OES_texture_float_linear")===!1){if(q!==In||ce!==In&&ce!==zr)ii("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.");q=In,ce=ce!==In&&ce!==un&&w.mipmaps.length>0?zr:In}if(e.texParameteri(P,e.TEXTURE_WRAP_S,Ge[w.wrapS]),e.texParameteri(P,e.TEXTURE_WRAP_T,Ge[w.wrapT]),P===e.TEXTURE_3D||P===e.TEXTURE_2D_ARRAY)e.texParameteri(P,e.TEXTURE_WRAP_R,Ge[w.wrapR]);if(e.texParameteri(P,e.TEXTURE_MAG_FILTER,xe[q]),e.texParameteri(P,e.TEXTURE_MIN_FILTER,xe[ce]),w.compareFunction)e.texParameteri(P,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(P,e.TEXTURE_COMPARE_FUNC,Ne[w.compareFunction]);if(t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===In)return;if(w.minFilter!==zo&&w.minFilter!==yi)return;if(w.type===Mi&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||i.get(w).__currentAnisotropy){let oe=t.get("EXT_texture_filter_anisotropic");e.texParameterf(P,oe.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy}}}function ze(P,w){let q=!1;if(P.__webglInit===void 0)P.__webglInit=!0,w.addEventListener("dispose",A),R(w);let ce=w.source,oe=f.get(ce);if(oe===void 0)oe={},f.set(ce,oe);let ue=H(w);if(ue!==P.__cacheKey){if(oe[ue]===void 0)oe[ue]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,q=!0;oe[ue].usedTimes++;let be=oe[P.__cacheKey];if(be!==void 0){if(oe[P.__cacheKey].usedTimes--,be.usedTimes===0)O(w)}P.__cacheKey=ue,P.__webglTexture=oe[ue].texture}return q}function Qe(P,w,q){return Math.floor(Math.floor(P/q)/w)}function Yt(P,w,q,ce){let ue=P.updateRanges;if(ue.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,w.width,w.height,q,ce,w.data);else{ue.sort((Be,U)=>Be.start-U.start);let be=0;for(let Be=1;Be<ue.length;Be++){let U=ue[be],ie=ue[Be],le=U.start+U.count,_e=Qe(ie.start,w.width,4),Pe=Qe(U.start,w.width,4);if(ie.start<=le+1&&_e===Pe&&Qe(ie.start+ie.count-1,w.width,4)===_e)U.count=Math.max(U.count,ie.start+ie.count-U.start);else++be,ue[be]=ie}ue.length=be+1;let ne=n.getParameter(e.UNPACK_ROW_LENGTH),se=n.getParameter(e.UNPACK_SKIP_PIXELS),ge=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,w.width);for(let Be=0,U=ue.length;Be<U;Be++){let ie=ue[Be],le=Math.floor(ie.start/4),_e=Math.ceil(ie.count/4),Pe=le%w.width,Ie=Math.floor(le/w.width),Ce=_e,ye=1;n.pixelStorei(e.UNPACK_SKIP_PIXELS,Pe),n.pixelStorei(e.UNPACK_SKIP_ROWS,Ie),n.texSubImage2D(e.TEXTURE_2D,0,Pe,Ie,Ce,1,q,ce,w.data)}P.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,ne),n.pixelStorei(e.UNPACK_SKIP_PIXELS,se),n.pixelStorei(e.UNPACK_SKIP_ROWS,ge)}}function Ht(P,w,q){let ce=e.TEXTURE_2D;if(w.isDataArrayTexture||w.isCompressedArrayTexture)ce=e.TEXTURE_2D_ARRAY;if(w.isData3DTexture)ce=e.TEXTURE_3D;let oe=ze(P,w),ue=w.source;n.bindTexture(ce,P.__webglTexture,e.TEXTURE0+q);let be=i.get(ue);if(ue.version!==be.__version||oe===!0){if(n.activeTexture(e.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let ye=pt.getPrimaries(pt.workingColorSpace),at=w.colorSpace===ss?null:pt.getPrimaries(w.colorSpace),Xe=w.colorSpace===ss||ye===at?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe)}n.pixelStorei(e.UNPACK_ALIGNMENT,w.unpackAlignment);let se=v(w.image,!1,s.maxTextureSize);se=it(w,se);let ge=r.convert(w.format,w.colorSpace),Be=r.convert(w.type),U=M(w.internalFormat,ge,Be,w.normalized,w.colorSpace,w.isVideoTexture);je(ce,w);let ie,le=w.mipmaps,_e=w.isVideoTexture!==!0,Pe=be.__version===void 0||oe===!0,Ie=ue.dataReady,Ce=y(w,se);if(w.isDepthTexture){if(U=m(w.format===is,w.type),Pe)if(_e)n.texStorage2D(e.TEXTURE_2D,1,U,se.width,se.height);else n.texImage2D(e.TEXTURE_2D,0,U,se.width,se.height,0,ge,Be,null)}else if(w.isDataTexture)if(le.length>0){if(_e&&Pe)n.texStorage2D(e.TEXTURE_2D,Ce,U,le[0].width,le[0].height);for(let ye=0,at=le.length;ye<at;ye++)if(ie=le[ye],_e){if(Ie)n.texSubImage2D(e.TEXTURE_2D,ye,0,0,ie.width,ie.height,ge,Be,ie.data)}else n.texImage2D(e.TEXTURE_2D,ye,U,ie.width,ie.height,0,ge,Be,ie.data);w.generateMipmaps=!1}else if(_e){if(Pe)n.texStorage2D(e.TEXTURE_2D,Ce,U,se.width,se.height);if(Ie)Yt(w,se,ge,Be)}else n.texImage2D(e.TEXTURE_2D,0,U,se.width,se.height,0,ge,Be,se.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){if(_e&&Pe)n.texStorage3D(e.TEXTURE_2D_ARRAY,Ce,U,le[0].width,le[0].height,se.depth);for(let ye=0,at=le.length;ye<at;ye++)if(ie=le[ye],w.format!==Si)if(ge!==null)if(_e){if(Ie)if(w.layerUpdates.size>0){let Xe=pu(ie.width,ie.height,w.format,w.type);for(let Re of w.layerUpdates){let ut=ie.data.subarray(Re*Xe/ie.data.BYTES_PER_ELEMENT,(Re+1)*Xe/ie.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,ye,0,0,Re,ie.width,ie.height,1,ge,ut)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,ye,0,0,0,ie.width,ie.height,se.depth,ge,ie.data)}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,ye,U,ie.width,ie.height,se.depth,0,ie.data,0,0);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(_e){if(Ie)n.texSubImage3D(e.TEXTURE_2D_ARRAY,ye,0,0,0,ie.width,ie.height,se.depth,ge,Be,ie.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,ye,U,ie.width,ie.height,se.depth,0,ge,Be,ie.data);if(w.layerUpdates.size>0)w.clearLayerUpdates()}else{if(_e&&Pe)n.texStorage2D(e.TEXTURE_2D,Ce,U,le[0].width,le[0].height);for(let ye=0,at=le.length;ye<at;ye++)if(ie=le[ye],w.format!==Si)if(ge!==null)if(_e){if(Ie)n.compressedTexSubImage2D(e.TEXTURE_2D,ye,0,0,ie.width,ie.height,ge,ie.data)}else n.compressedTexImage2D(e.TEXTURE_2D,ye,U,ie.width,ie.height,0,ie.data);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(_e){if(Ie)n.texSubImage2D(e.TEXTURE_2D,ye,0,0,ie.width,ie.height,ge,Be,ie.data)}else n.texImage2D(e.TEXTURE_2D,ye,U,ie.width,ie.height,0,ge,Be,ie.data)}else if(w.isDataArrayTexture)if(_e){if(Pe)n.texStorage3D(e.TEXTURE_2D_ARRAY,Ce,U,se.width,se.height,se.depth);if(Ie)if(w.layerUpdates.size>0){let ye=pu(se.width,se.height,w.format,w.type);for(let at of w.layerUpdates){let Xe=se.data.subarray(at*ye/se.data.BYTES_PER_ELEMENT,(at+1)*ye/se.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,at,se.width,se.height,1,ge,Be,Xe)}w.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,se.width,se.height,se.depth,ge,Be,se.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,U,se.width,se.height,se.depth,0,ge,Be,se.data);else if(w.isData3DTexture)if(_e){if(Pe)n.texStorage3D(e.TEXTURE_3D,Ce,U,se.width,se.height,se.depth);if(Ie)n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,se.width,se.height,se.depth,ge,Be,se.data)}else n.texImage3D(e.TEXTURE_3D,0,U,se.width,se.height,se.depth,0,ge,Be,se.data);else if(w.isFramebufferTexture){if(Pe)if(_e)n.texStorage2D(e.TEXTURE_2D,Ce,U,se.width,se.height);else{let{width:ye,height:at}=se;for(let Xe=0;Xe<Ce;Xe++)n.texImage2D(e.TEXTURE_2D,Xe,U,ye,at,0,ge,Be,null),ye>>=1,at>>=1}}else if(w.isHTMLTexture){if(typeof e.texElementSubImage2D==="function"){let ye=e.canvas;if(ye.getAttribute("content")!=="drawable")ye.setAttribute("content","drawable");if(!se.hasAttribute("drawable"))se.setAttribute("drawable","");if(se.parentNode!==ye){ye.appendChild(se),u.add(w),ye.onpaint=(ut)=>{let tn=ut.changedElements;for(let Dn of u)if(tn.includes(Dn.image))Dn.needsUpdate=!0},ye.requestPaint();return}let at;try{at=ye.getElementImageDefaultSize(se)}catch(ut){if(ut.name!=="InvalidStateError")throw ut;ye.requestPaint();return}let Xe=Math.ceil(at.width),Re=Math.ceil(at.height);if(Xe===0||Re===0)return;if(Pe||P.__width!==Xe||P.__height!==Re)n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,Xe,Re,0,e.RGBA,e.UNSIGNED_BYTE,null),P.__width=Xe,P.__height=Re;e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,se,{width:Xe,height:Re}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(le.length>0){if(_e&&Pe){let ye=_n(le[0]);n.texStorage2D(e.TEXTURE_2D,Ce,U,ye.width,ye.height)}for(let ye=0,at=le.length;ye<at;ye++)if(ie=le[ye],_e){if(Ie)n.texSubImage2D(e.TEXTURE_2D,ye,0,0,ge,Be,ie)}else n.texImage2D(e.TEXTURE_2D,ye,U,ge,Be,ie);w.generateMipmaps=!1}else if(_e){if(Pe){let ye=_n(se);n.texStorage2D(e.TEXTURE_2D,Ce,U,ye.width,ye.height)}if(Ie)n.texSubImage2D(e.TEXTURE_2D,0,0,0,ge,Be,se)}else n.texImage2D(e.TEXTURE_2D,0,U,ge,Be,se);if(b(w)&&w.mipmapsAutoUpdate===!0)S(ce);if(be.__version=ue.version,w.onUpdate)w.onUpdate(w)}P.__version=w.version}function Ln(P,w,q){if(w.image.length!==6)return;let ce=ze(P,w),oe=w.source;n.bindTexture(e.TEXTURE_CUBE_MAP,P.__webglTexture,e.TEXTURE0+q);let ue=i.get(oe);if(oe.version!==ue.__version||ce===!0){n.activeTexture(e.TEXTURE0+q);let be=pt.getPrimaries(pt.workingColorSpace),ne=w.colorSpace===ss?null:pt.getPrimaries(w.colorSpace),se=w.colorSpace===ss||be===ne?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);let ge=w.isCompressedTexture||w.image[0].isCompressedTexture,Be=w.image[0]&&w.image[0].isDataTexture,U=[];for(let Re=0;Re<6;Re++){if(!ge&&!Be)U[Re]=v(w.image[Re],!0,s.maxCubemapSize);else U[Re]=Be?w.image[Re].image:w.image[Re];U[Re]=it(w,U[Re])}let ie=U[0],le=r.convert(w.format,w.colorSpace),_e=r.convert(w.type),Pe=M(w.internalFormat,le,_e,w.normalized,w.colorSpace),Ie=w.isVideoTexture!==!0,Ce=ue.__version===void 0||ce===!0,ye=oe.dataReady,at=y(w,ie);je(e.TEXTURE_CUBE_MAP,w);let Xe;if(w.isDepthTexture){if(Pe=m(w.format===is,w.type),Ce)if(Ie)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,Pe,ie.width,ie.height);else for(let Re=0;Re<6;Re++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,Pe,ie.width,ie.height,0,le,_e,null)}else if(ge){if(Ie&&Ce)n.texStorage2D(e.TEXTURE_CUBE_MAP,at,Pe,ie.width,ie.height);for(let Re=0;Re<6;Re++){Xe=U[Re].mipmaps;for(let ut=0;ut<Xe.length;ut++){let tn=Xe[ut];if(w.format!==Si)if(le!==null)if(Ie){if(ye)n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut,0,0,tn.width,tn.height,le,tn.data)}else n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut,Pe,tn.width,tn.height,0,tn.data);else $e("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(Ie){if(ye)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut,0,0,tn.width,tn.height,le,_e,tn.data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut,Pe,tn.width,tn.height,0,le,_e,tn.data)}}}else{if(Xe=w.mipmaps,Ie&&Ce){if(Xe.length>0)at++;let Re=_n(U[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,at,Pe,Re.width,Re.height)}for(let Re=0;Re<6;Re++)if(Be){if(Ie){if(ye)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,0,0,U[Re].width,U[Re].height,le,_e,U[Re].data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,Pe,U[Re].width,U[Re].height,0,le,_e,U[Re].data);for(let ut=0;ut<Xe.length;ut++){let Dn=Xe[ut].image[Re].image;if(Ie){if(ye)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut+1,0,0,Dn.width,Dn.height,le,_e,Dn.data)}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut+1,Pe,Dn.width,Dn.height,0,le,_e,Dn.data)}}else{if(Ie){if(ye)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,0,0,le,_e,U[Re])}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,Pe,le,_e,U[Re]);for(let ut=0;ut<Xe.length;ut++){let tn=Xe[ut];if(Ie){if(ye)n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut+1,0,0,le,_e,tn.image[Re])}else n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Re,ut+1,Pe,le,_e,tn.image[Re])}}}if(b(w)&&w.mipmapsAutoUpdate===!0)S(e.TEXTURE_CUBE_MAP);if(ue.__version=oe.version,w.onUpdate)w.onUpdate(w)}P.__version=w.version}function Ut(P,w,q,ce,oe,ue){let be=r.convert(q.format,q.colorSpace),ne=r.convert(q.type),se=M(q.internalFormat,be,ne,q.normalized,q.colorSpace),ge=i.get(w),Be=i.get(q);if(Be.__renderTarget=w,!ge.__hasExternalTextures){let U=Math.max(1,w.width>>ue),ie=Math.max(1,w.height>>ue);if(oe===e.TEXTURE_3D||oe===e.TEXTURE_2D_ARRAY)n.texImage3D(oe,ue,se,U,ie,w.depth,0,be,ne,null);else n.texImage2D(oe,ue,se,U,ie,0,be,ne,null)}if(n.bindFramebuffer(e.FRAMEBUFFER,P),Tt(w))a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ce,oe,Be.__webglTexture,0,ae(w));else if(oe===e.TEXTURE_2D||oe>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&oe<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)e.framebufferTexture2D(e.FRAMEBUFFER,ce,oe,Be.__webglTexture,ue);n.bindFramebuffer(e.FRAMEBUFFER,null)}function Jt(P,w,q){if(e.bindRenderbuffer(e.RENDERBUFFER,P),w.depthBuffer){let ce=w.depthTexture,oe=ce&&ce.isDepthTexture?ce.type:null,ue=m(w.stencilBuffer,oe),be=w.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(Tt(w))a.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ae(w),ue,w.width,w.height);else if(q)e.renderbufferStorageMultisample(e.RENDERBUFFER,ae(w),ue,w.width,w.height);else e.renderbufferStorage(e.RENDERBUFFER,ue,w.width,w.height);e.framebufferRenderbuffer(e.FRAMEBUFFER,be,e.RENDERBUFFER,P)}else{let ce=w.textures;for(let oe=0;oe<ce.length;oe++){let ue=ce[oe],be=r.convert(ue.format,ue.colorSpace),ne=r.convert(ue.type),se=M(ue.internalFormat,be,ne,ue.normalized,ue.colorSpace);if(Tt(w))a.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ae(w),se,w.width,w.height);else if(q)e.renderbufferStorageMultisample(e.RENDERBUFFER,ae(w),se,w.width,w.height);else e.renderbufferStorage(e.RENDERBUFFER,se,w.width,w.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function rn(P,w,q){let ce=w.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let oe=i.get(w.depthTexture);oe.__renderTarget=w;let ue=ce?w.depthTexture.image[0]:w.depthTexture.image;if(!oe.__webglTexture||ue.width!==w.width||ue.height!==w.height)ue.width=w.width,ue.height=w.height,w.depthTexture.needsUpdate=!0;if(ce)pe(w.depthTexture,0);else he(w.depthTexture,0);let be=oe.__webglTexture,ne=ae(w),se=ce?e.TEXTURE_CUBE_MAP_POSITIVE_X+q:e.TEXTURE_2D,ge=w.depthTexture.format===is?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(w.depthTexture.format===er)if(Tt(w))a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ge,se,be,0,ne);else e.framebufferTexture2D(e.FRAMEBUFFER,ge,se,be,0);else if(w.depthTexture.format===is)if(Tt(w))a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,ge,se,be,0,ne);else e.framebufferTexture2D(e.FRAMEBUFFER,ge,se,be,0);else throw Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Qt(P){let w=i.get(P),q=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let ce=P.depthTexture;if(w.__depthDisposeCallback)w.__depthDisposeCallback();if(ce){let oe=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ce.removeEventListener("dispose",oe)};ce.addEventListener("dispose",oe),w.__depthDisposeCallback=oe}w.__boundDepthTexture=ce}if(P.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let ce=0;ce<6;ce++)rn(w.__webglFramebuffer[ce],P,ce);else if(P.texture.mipmaps.length>0)rn(w.__webglFramebuffer[0],P,0);else rn(w.__webglFramebuffer,P,0);else if(q){w.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(n.bindFramebuffer(e.FRAMEBUFFER,w.__webglFramebuffer[ce]),w.__webglDepthbuffer[ce]===void 0)w.__webglDepthbuffer[ce]=e.createRenderbuffer(),Jt(w.__webglDepthbuffer[ce],P,!1);else{let oe=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ue=w.__webglDepthbuffer[ce];e.bindRenderbuffer(e.RENDERBUFFER,ue),e.framebufferRenderbuffer(e.FRAMEBUFFER,oe,e.RENDERBUFFER,ue)}}else{if(P.texture.mipmaps.length>0)n.bindFramebuffer(e.FRAMEBUFFER,w.__webglFramebuffer[0]);else n.bindFramebuffer(e.FRAMEBUFFER,w.__webglFramebuffer);if(w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=e.createRenderbuffer(),Jt(w.__webglDepthbuffer,P,!1);else{let oe=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ue=w.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,ue),e.framebufferRenderbuffer(e.FRAMEBUFFER,oe,e.RENDERBUFFER,ue)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Vt(P,w,q){let ce=i.get(P);if(w!==void 0)Ut(ce.__webglFramebuffer,P,P.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0);if(q!==void 0)Qt(P)}function k(P){let w=P.texture,q=i.get(P),ce=i.get(w);P.addEventListener("dispose",F),R(P);let oe=P.textures,ue=P.isWebGLCubeRenderTarget===!0,be=oe.length>1;if(!be){if(ce.__webglTexture===void 0)ce.__webglTexture=e.createTexture();ce.__version=w.version,o.memory.textures++}if(ue){q.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(w.mipmaps.length>0){q.__webglFramebuffer[ne]=[];for(let se=0;se<w.mipmaps.length;se++)q.__webglFramebuffer[ne][se]=e.createFramebuffer()}else q.__webglFramebuffer[ne]=e.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let ne=0;ne<w.mipmaps.length;ne++)q.__webglFramebuffer[ne]=e.createFramebuffer()}else q.__webglFramebuffer=e.createFramebuffer();if(be)for(let ne=0,se=oe.length;ne<se;ne++){let ge=i.get(oe[ne]);if(ge.__webglTexture===void 0)ge.__webglTexture=e.createTexture(),o.memory.textures++}if(P.samples>0&&Tt(P)===!1){q.__webglMultisampledFramebuffer=e.createFramebuffer(),q.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let ne=0;ne<oe.length;ne++){let se=oe[ne];q.__webglColorRenderbuffer[ne]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,q.__webglColorRenderbuffer[ne]);let ge=r.convert(se.format,se.colorSpace),Be=r.convert(se.type),U=M(se.internalFormat,ge,Be,se.normalized,se.colorSpace,P.isXRRenderTarget===!0),ie=ae(P);e.renderbufferStorageMultisample(e.RENDERBUFFER,ie,U,P.width,P.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ne,e.RENDERBUFFER,q.__webglColorRenderbuffer[ne])}if(e.bindRenderbuffer(e.RENDERBUFFER,null),P.depthBuffer)q.__webglDepthRenderbuffer=e.createRenderbuffer(),Jt(q.__webglDepthRenderbuffer,P,!0);n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(ue){n.bindTexture(e.TEXTURE_CUBE_MAP,ce.__webglTexture),je(e.TEXTURE_CUBE_MAP,w);for(let ne=0;ne<6;ne++)if(w.mipmaps.length>0)for(let se=0;se<w.mipmaps.length;se++)Ut(q.__webglFramebuffer[ne][se],P,w,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ne,se);else Ut(q.__webglFramebuffer[ne],P,w,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);if(b(w))S(e.TEXTURE_CUBE_MAP);else if(w.mipmaps.length>0)e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,w.mipmaps.length-1);n.unbindTexture()}else if(be){for(let ne=0,se=oe.length;ne<se;ne++){let ge=oe[ne],Be=i.get(ge),U=e.TEXTURE_2D;if(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)U=P.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY;if(n.bindTexture(U,Be.__webglTexture),je(U,ge),Ut(q.__webglFramebuffer,P,ge,e.COLOR_ATTACHMENT0+ne,U,0),b(ge))S(U)}n.unbindTexture()}else{let ne=e.TEXTURE_2D;if(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)ne=P.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY;if(n.bindTexture(ne,ce.__webglTexture),je(ne,w),w.mipmaps.length>0)for(let se=0;se<w.mipmaps.length;se++)Ut(q.__webglFramebuffer[se],P,w,e.COLOR_ATTACHMENT0,ne,se);else Ut(q.__webglFramebuffer,P,w,e.COLOR_ATTACHMENT0,ne,0);if(b(w))S(ne);else if(w.mipmaps.length>0)e.texParameteri(ne,e.TEXTURE_MAX_LEVEL,w.mipmaps.length-1);n.unbindTexture()}if(P.depthBuffer)Qt(P)}function qt(P){let w=P.textures;for(let q=0,ce=w.length;q<ce;q++){let oe=w[q];if(b(oe)&&oe.mipmapsAutoUpdate===!0){let ue=E(P),be=i.get(oe).__webglTexture;n.bindTexture(ue,be),S(ue),n.unbindTexture()}}}let yt=[];function en(P){if(P.samples>0){if(Tt(P)===!1){let{textures:w,width:q,height:ce}=P,oe=e.COLOR_BUFFER_BIT,ue=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,be=i.get(P),ne=w.length>1;if(ne)for(let ge=0;ge<w.length;ge++)n.bindFramebuffer(e.FRAMEBUFFER,be.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,be.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.TEXTURE_2D,null,0);if(n.bindFramebuffer(e.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0)n.bindFramebuffer(e.DRAW_FRAMEBUFFER,be.__webglFramebuffer[0]);else n.bindFramebuffer(e.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let ge=0;ge<w.length;ge++){if(P.resolveDepthBuffer){if(P.depthBuffer)oe|=e.DEPTH_BUFFER_BIT;if(P.stencilBuffer&&P.resolveStencilBuffer)oe|=e.STENCIL_BUFFER_BIT}if(ne){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,be.__webglColorRenderbuffer[ge]);let Be=i.get(w[ge]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Be,0)}if(e.blitFramebuffer(0,0,q,ce,0,0,q,ce,oe,e.NEAREST),l===!0){if(yt.length=0,yt.push(e.COLOR_ATTACHMENT0+ge),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1)yt.push(ue);e.invalidateFramebuffer(e.READ_FRAMEBUFFER,yt)}}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),ne)for(let ge=0;ge<w.length;ge++){n.bindFramebuffer(e.FRAMEBUFFER,be.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.RENDERBUFFER,be.__webglColorRenderbuffer[ge]);let Be=i.get(w[ge]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,be.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+ge,e.TEXTURE_2D,Be,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let w=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[w])}}}function ae(P){return Math.min(s.maxSamples,P.samples)}function Tt(P){let w=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Je(P){let w=o.render.frame;if(h.get(P)!==w)h.set(P,w),P.update()}function it(P,w){let{colorSpace:q,format:ce,type:oe}=P;if(P.isCompressedTexture===!0||P.isVideoTexture===!0)return w;if(q!==Vn&&q!==ss)if(pt.getTransfer(q)===Gt){if(ce!==Si||oe!==vi)$e("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else tt("WebGLTextures: Unsupported texture color space:",q);return w}function _n(P){if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement)c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height;else if(typeof VideoFrame<"u"&&P instanceof VideoFrame)c.width=P.displayWidth,c.height=P.displayHeight;else c.width=P.width,c.height=P.height;return c}this.allocateTextureUnit=ee,this.resetTextureUnits=re,this.getTextureUnits=Y,this.setTextureUnits=Q,this.setTexture2D=he,this.setTexture2DArray=de,this.setTexture3D=fe,this.setTextureCube=pe,this.rebindTextures=Vt,this.setupRenderTarget=k,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=en,this.setupDepthRenderbuffer=Qt,this.setupFrameBufferTexture=Ut,this.useMultisampledRTT=Tt,this.dispose=G}function uv(e,t){function n(i,s=ss){let r,o=pt.getTransfer(s);if(i===vi)return e.UNSIGNED_BYTE;if(i===jc)return e.UNSIGNED_SHORT_4_4_4_4;if(i===Jc)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Rf)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===Cf)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===Ef)return e.BYTE;if(i===Af)return e.SHORT;if(i===ko)return e.UNSIGNED_SHORT;if(i===Kc)return e.INT;if(i===Ts)return e.UNSIGNED_INT;if(i===Mi)return e.FLOAT;if(i===ri)return e.HALF_FLOAT;if(i===If)return e.ALPHA;if(i===Pf)return e.RGB;if(i===Si)return e.RGBA;if(i===er)return e.DEPTH_COMPONENT;if(i===is)return e.DEPTH_STENCIL;if(i===Lf)return e.RED;if(i===Qc)return e.RED_INTEGER;if(i===tr)return e.RG;if(i===eh)return e.RG_INTEGER;if(i===th)return e.RGBA_INTEGER;if(i===hl||i===ul||i===dl||i===fl)if(o===Gt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===hl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ul)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===dl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===fl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===hl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ul)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===dl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===fl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===nh||i===ih||i===sh||i===rh)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===nh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ih)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===sh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===rh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===oh||i===ah||i===lh||i===ch||i===hh||i===pl||i===uh)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===oh||i===ah)return o===Gt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===lh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ch)return r.COMPRESSED_R11_EAC;if(i===hh)return r.COMPRESSED_SIGNED_R11_EAC;if(i===pl)return r.COMPRESSED_RG11_EAC;if(i===uh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===dh||i===fh||i===ph||i===mh||i===gh||i===_h||i===xh||i===yh||i===vh||i===Mh||i===Sh||i===bh||i===wh||i===Th)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===dh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===fh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ph)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===mh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===gh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===_h)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===xh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===yh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===vh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Mh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Sh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===bh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===wh)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Th)return o===Gt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Eh||i===Ah||i===Rh)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Eh)return o===Gt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ah)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Rh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ch||i===Ih||i===ml||i===Ph)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ch)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ih)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ml)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ph)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(i===Qs)return e.UNSIGNED_INT_24_8;return e[i]!==void 0?e[i]:null}return{convert:n}}var dv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fv=`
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

}`;class Fp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new El(e.texture);if(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)this.depthNear=e.depthNear,this.depthFar=e.depthFar;this.texture=n}}getMesh(e){if(this.texture!==null){if(this.mesh===null){let t=e.cameras[0].viewport,n=new qn({vertexShader:dv,fragmentShader:fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new nt(new ir(20,20),n)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Op extends Ni{constructor(e,t){super();let n=this,i=null,s=1,r=null,o="local-floor",a=1,l=null,c=null,h=null,u=null,d=null,f=null,_=typeof XRWebGLBinding<"u",x=new Fp,p={},g=t.getContextAttributes(),v=null,b=null,S=[],E=[],M=new Te,m=null,y=null,R=new vn;R.viewport=new bt;let C=new vn;C.viewport=new bt;let A=[R,C],F=new uu,N=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ee){let H=S[ee];if(H===void 0)H=new $o,S[ee]=H;return H.getTargetRaySpace()},this.getControllerGrip=function(ee){let H=S[ee];if(H===void 0)H=new $o,S[ee]=H;return H.getGripSpace()},this.getHand=function(ee){let H=S[ee];if(H===void 0)H=new $o,S[ee]=H;return H.getHandSpace()};function G(ee){let H=E.indexOf(ee.inputSource);if(H===-1)return;let he=S[H];if(he!==void 0)he.update(ee.inputSource,ee.frame,l||r),he.dispatchEvent({type:ee.type,data:ee.inputSource})}function B(){i.removeEventListener("select",G),i.removeEventListener("selectstart",G),i.removeEventListener("selectend",G),i.removeEventListener("squeeze",G),i.removeEventListener("squeezestart",G),i.removeEventListener("squeezeend",G),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",O);for(let ee=0;ee<S.length;ee++){let H=E[ee];if(H===null)continue;E[ee]=null,S[ee].disconnect(H)}N=null,D=null,x.reset();for(let ee in p)delete p[ee];if(e.setRenderTarget(v),d=null,u=null,h=null,i=null,b=null,Q.stop(),n.isPresenting=!1,e.setPixelRatio(m),e.setSize(M.width,M.height,!1),y!==null){let ee=y.camera;ee.fov=y.fov,ee.zoom=y.zoom,ee.updateProjectionMatrix(),y=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ee){if(s=ee,n.isPresenting===!0)$e("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ee){if(o=ee,n.isPresenting===!0)$e("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(ee){l=ee},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){if(h===null&&_)h=new XRWebGLBinding(i,t);return h},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(ee){if(i=ee,i!==null){if(v=e.getRenderTarget(),i.addEventListener("select",G),i.addEventListener("selectstart",G),i.addEventListener("selectend",G),i.addEventListener("squeeze",G),i.addEventListener("squeezestart",G),i.addEventListener("squeezeend",G),i.addEventListener("end",B),i.addEventListener("inputsourceschange",O),g.xrCompatible!==!0)await t.makeXRCompatible();if(m=e.getPixelRatio(),e.getSize(M),!(_&&("createProjectionLayer"in XRWebGLBinding.prototype))){let he={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(i,t,he),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new oi(d.framebufferWidth,d.framebufferHeight,{format:Si,type:vi,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let he=null,de=null,fe=null;if(g.depth)fe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,he=g.stencil?is:er,de=g.stencil?Qs:Ts;let pe={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:s};h=this.getBinding(),u=h.createProjectionLayer(pe),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),b=new oi(u.textureWidth,u.textureHeight,{format:Si,type:vi,depthTexture:new Cs(u.textureWidth,u.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,he),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(a),l=null,r=await i.requestReferenceSpace(o),Q.setContext(i),Q.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function O(ee){for(let H=0;H<ee.removed.length;H++){let he=ee.removed[H],de=E.indexOf(he);if(de>=0)E[de]=null,S[de].disconnect(he)}for(let H=0;H<ee.added.length;H++){let he=ee.added[H],de=E.indexOf(he);if(de===-1){for(let pe=0;pe<S.length;pe++)if(pe>=E.length){E.push(he),de=pe;break}else if(E[pe]===null){E[pe]=he,de=pe;break}if(de===-1)break}let fe=S[de];if(fe)fe.connect(he)}}function Z(ee,H){if(H===null)ee.matrixWorld.copy(ee.matrix);else ee.matrixWorld.multiplyMatrices(H.matrixWorld,ee.matrix);ee.matrixWorldInverse.copy(ee.matrixWorld).invert()}this.updateCamera=function(ee){if(i===null)return;let{near:H,far:he}=ee;if(x.texture!==null){if(x.depthNear>0)H=x.depthNear;if(x.depthFar>0)he=x.depthFar}if(F.near=C.near=R.near=H,F.far=C.far=R.far=he,N!==F.near||D!==F.far)i.updateRenderState({depthNear:F.near,depthFar:F.far}),N=F.near,D=F.far;F.layers.mask=ee.layers.mask|6,R.layers.mask=F.layers.mask&-5,C.layers.mask=F.layers.mask&-3;let de=ee.parent,fe=F.cameras;Z(F,de);for(let pe=0;pe<fe.length;pe++)Z(fe[pe],de);if(F.projectionMatrix.copy(R.projectionMatrix),F.projectionMatrixInverse.copy(R.projectionMatrixInverse),y===null&&ee.isPerspectiveCamera)y={camera:ee,fov:ee.fov,zoom:ee.zoom};V(ee,F,de)};function V(ee,H,he){if(he===null)ee.matrix.copy(H.matrixWorld);else ee.matrix.copy(he.matrixWorld),ee.matrix.invert(),ee.matrix.multiply(H.matrixWorld);if(ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.updateMatrixWorld(!0),ee.projectionMatrix.copy(H.projectionMatrix),ee.projectionMatrixInverse.copy(H.projectionMatrixInverse),ee.isPerspectiveCamera)ee.fov=Ys*2*Math.atan(1/ee.projectionMatrix.elements[5]),ee.zoom=1}this.getCamera=function(){return F},this.getFoveation=function(){if(u===null&&d===null)return;return a},this.setFoveation=function(ee){if(a=ee,u!==null)u.fixedFoveation=ee;if(d!==null&&d.fixedFoveation!==void 0)d.fixedFoveation=ee},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(F)},this.getCameraTexture=function(ee){return p[ee]};let re=null;function Y(ee,H){if(c=H.getViewerPose(l||r),f=H,c!==null){let he=c.views;if(d!==null)e.setRenderTargetFramebuffer(b,d.framebuffer),e.setRenderTarget(b);let de=!1;if(he.length!==F.cameras.length)F.cameras.length=0,de=!0;for(let xe=0;xe<he.length;xe++){let Ne=he[xe],je=null;if(d!==null)je=d.getViewport(Ne);else{let Qe=h.getViewSubImage(u,Ne);if(je=Qe.viewport,xe===0)e.setRenderTargetTextures(b,Qe.colorTexture,Qe.depthStencilTexture),e.setRenderTarget(b)}let ze=A[xe];if(ze===void 0)ze=new vn,ze.layers.enable(xe),ze.viewport=new bt,A[xe]=ze;if(ze.matrix.fromArray(Ne.transform.matrix),ze.matrix.decompose(ze.position,ze.quaternion,ze.scale),ze.projectionMatrix.fromArray(Ne.projectionMatrix),ze.projectionMatrixInverse.copy(ze.projectionMatrix).invert(),ze.viewport.set(je.x,je.y,je.width,je.height),xe===0)F.matrix.copy(ze.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale);if(de===!0)F.cameras.push(ze)}let fe=i.enabledFeatures;if(fe&&fe.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&_){h=n.getBinding();let xe=h.getDepthInformation(he[0]);if(xe&&xe.isValid&&xe.texture)x.init(xe,i.renderState)}if(fe&&fe.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let xe=0;xe<he.length;xe++){let Ne=he[xe].camera;if(Ne){let je=p[Ne];if(!je)je=new El,p[Ne]=je;let ze=h.getCameraImage(Ne);je.sourceTexture=ze}}}}for(let he=0;he<S.length;he++){let de=E[he],fe=S[he];if(de!==null&&fe!==void 0)fe.update(de,H,l||r)}if(re)re(ee,H);if(H.detectedPlanes)n.dispatchEvent({type:"planesdetected",data:H});f=null}let Q=new vp;Q.setAnimationLoop(Y),this.setAnimationLoop=function(ee){re=ee},this.dispose=function(){}}}var pv=new Ee,Bp=new st;Bp.set(-1,0,0,0,1,0,0,0,1);function mv(e,t){function n(p,g){if(p.matrixAutoUpdate===!0)p.updateMatrix();g.value.copy(p.matrix)}function i(p,g){if(g.color.getRGB(p.fogColor.value,tu(e)),g.isFog)p.fogNear.value=g.near,p.fogFar.value=g.far;else if(g.isFogExp2)p.fogDensity.value=g.density}function s(p,g,v,b,S){if(g.isNodeMaterial)g.uniformsNeedUpdate=!1;else if(g.isMeshBasicMaterial)r(p,g);else if(g.isMeshLambertMaterial){if(r(p,g),g.envMap)p.envMapIntensity.value=g.envMapIntensity}else if(g.isMeshToonMaterial)r(p,g),u(p,g);else if(g.isMeshPhongMaterial){if(r(p,g),h(p,g),g.envMap)p.envMapIntensity.value=g.envMapIntensity}else if(g.isMeshStandardMaterial){if(r(p,g),d(p,g),g.isMeshPhysicalMaterial)f(p,g,S)}else if(g.isMeshMatcapMaterial)r(p,g),_(p,g);else if(g.isMeshDepthMaterial)r(p,g);else if(g.isMeshDistanceMaterial)r(p,g),x(p,g);else if(g.isMeshNormalMaterial)r(p,g);else if(g.isLineBasicMaterial){if(o(p,g),g.isLineDashedMaterial)a(p,g)}else if(g.isPointsMaterial)l(p,g,v,b);else if(g.isSpriteMaterial)c(p,g);else if(g.isShadowMaterial)p.color.value.copy(g.color),p.opacity.value=g.opacity;else if(g.isShaderMaterial)g.uniformsNeedUpdate=!1}function r(p,g){if(p.opacity.value=g.opacity,g.color)p.diffuse.value.copy(g.color);if(g.emissive)p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity);if(g.map)p.map.value=g.map,n(g.map,p.mapTransform);if(g.alphaMap)p.alphaMap.value=g.alphaMap,n(g.alphaMap,p.alphaMapTransform);if(g.bumpMap){if(p.bumpMap.value=g.bumpMap,n(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Cn)p.bumpScale.value*=-1}if(g.normalMap){if(p.normalMap.value=g.normalMap,n(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Cn)p.normalScale.value.negate()}if(g.displacementMap)p.displacementMap.value=g.displacementMap,n(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias;if(g.emissiveMap)p.emissiveMap.value=g.emissiveMap,n(g.emissiveMap,p.emissiveMapTransform);if(g.specularMap)p.specularMap.value=g.specularMap,n(g.specularMap,p.specularMapTransform);if(g.alphaTest>0)p.alphaTest.value=g.alphaTest;let v=t.get(g),b=v.envMap,S=v.envMapRotation;if(b){if(p.envMap.value=b,p.envMapRotation.value.setFromMatrix4(pv.makeRotationFromEuler(S)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1)p.envMapRotation.value.premultiply(Bp);p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio}if(g.lightMap)p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,n(g.lightMap,p.lightMapTransform);if(g.aoMap)p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,n(g.aoMap,p.aoMapTransform)}function o(p,g){if(p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map)p.map.value=g.map,n(g.map,p.mapTransform)}function a(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,v,b){if(p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*v,p.scale.value=b*0.5,g.map)p.map.value=g.map,n(g.map,p.uvTransform);if(g.alphaMap)p.alphaMap.value=g.alphaMap,n(g.alphaMap,p.alphaMapTransform);if(g.alphaTest>0)p.alphaTest.value=g.alphaTest}function c(p,g){if(p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map)p.map.value=g.map,n(g.map,p.mapTransform);if(g.alphaMap)p.alphaMap.value=g.alphaMap,n(g.alphaMap,p.alphaMapTransform);if(g.alphaTest>0)p.alphaTest.value=g.alphaTest}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,0.0001)}function u(p,g){if(g.gradientMap)p.gradientMap.value=g.gradientMap}function d(p,g){if(p.metalness.value=g.metalness,g.metalnessMap)p.metalnessMap.value=g.metalnessMap,n(g.metalnessMap,p.metalnessMapTransform);if(p.roughness.value=g.roughness,g.roughnessMap)p.roughnessMap.value=g.roughnessMap,n(g.roughnessMap,p.roughnessMapTransform);if(g.envMap)p.envMapIntensity.value=g.envMapIntensity}function f(p,g,v){if(p.ior.value=g.ior,g.diffuseRoughness>0){if(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap)p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,n(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform)}if(g.sheen>0){if(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap)p.sheenColorMap.value=g.sheenColorMap,n(g.sheenColorMap,p.sheenColorMapTransform);if(g.sheenRoughnessMap)p.sheenRoughnessMap.value=g.sheenRoughnessMap,n(g.sheenRoughnessMap,p.sheenRoughnessMapTransform)}if(g.clearcoat>0){if(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap)p.clearcoatMap.value=g.clearcoatMap,n(g.clearcoatMap,p.clearcoatMapTransform);if(g.clearcoatRoughnessMap)p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,n(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform);if(g.clearcoatNormalMap){if(p.clearcoatNormalMap.value=g.clearcoatNormalMap,n(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Cn)p.clearcoatNormalScale.value.negate()}}if(g.dispersion>0)p.dispersion.value=g.dispersion;if(g.retroreflectivity>0)p.retroreflectivity.value=g.retroreflectivity;if(g.iridescence>0){if(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap)p.iridescenceMap.value=g.iridescenceMap,n(g.iridescenceMap,p.iridescenceMapTransform);if(g.iridescenceThicknessMap)p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,n(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform)}if(g.transmission>0){if(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap)p.transmissionMap.value=g.transmissionMap,n(g.transmissionMap,p.transmissionMapTransform);if(p.thickness.value=g.thickness,g.thicknessMap)p.thicknessMap.value=g.thicknessMap,n(g.thicknessMap,p.thicknessMapTransform);p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)}if(g.anisotropy>0){if(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap)p.anisotropyMap.value=g.anisotropyMap,n(g.anisotropyMap,p.anisotropyMapTransform)}if(p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap)p.specularColorMap.value=g.specularColorMap,n(g.specularColorMap,p.specularColorMapTransform);if(g.specularIntensityMap)p.specularIntensityMap.value=g.specularIntensityMap,n(g.specularIntensityMap,p.specularIntensityMapTransform)}function _(p,g){if(g.matcap)p.matcap.value=g.matcap}function x(p,g){let v=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function gv(e,t,n,i){let s={},r={};function o(v,b){let S=b.program;i.uniformBlockBinding(v,S,s[v.id])}function a(v,b){let S=s[v.id];if(S===void 0)_(v),S=l(v),s[v.id]=S,v.addEventListener("dispose",p);let E=b.program;i.updateUBOMapping(v,E);let M=t.render.frame;if(r[v.id]!==M)c(v),r[v.id]=M}function l(v){let b=e.createBuffer(),S=v.__size,E=v.usage;return e.bindBuffer(e.UNIFORM_BUFFER,b),e.bufferData(e.UNIFORM_BUFFER,S,E),e.bindBuffer(e.UNIFORM_BUFFER,null),b}function c(v){let b=s[v.id],S=v.uniforms,E=v.__cache;e.bindBuffer(e.UNIFORM_BUFFER,b);for(let M=0,m=S.length;M<m;M++){let y=S[M];if(Array.isArray(y))for(let R=0,C=y.length;R<C;R++)h(y[R],M,R,E);else h(y,M,0,E)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function h(v,b,S,E){if(d(v,b,S,E)===!0){let{__offset:M,value:m}=v;if(Array.isArray(m)){let y=0;for(let R=0;R<m.length;R++){let C=m[R],A=x(C,!0);u(C,v.__data,y),y+=A.storage/Float32Array.BYTES_PER_ELEMENT}}else u(m,v.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,M,v.__data)}}function u(v,b,S){if(typeof v==="number"||typeof v==="boolean")b[S]=v;else if(v.isMatrix3)b[S]=v.elements[0],b[S+1]=v.elements[1],b[S+2]=v.elements[2],b[S+3]=0,b[S+4]=v.elements[3],b[S+5]=v.elements[4],b[S+6]=v.elements[5],b[S+7]=0,b[S+8]=v.elements[6],b[S+9]=v.elements[7],b[S+10]=v.elements[8],b[S+11]=0;else if(ArrayBuffer.isView(v))b.set(v.subarray(0,b.length-S),S);else v.toArray(b,S)}function d(v,b,S,E){let M=v.value,m=b+"_"+S;if(Array.isArray(M)){if(E[m]===void 0)E[m]=[];let y=E[m],R=!1;for(let C=0;C<M.length;C++)if(f(M[C],y,C)===!0)R=!0;return R}return f(M,E,m)}function f(v,b,S){if(b[S]===void 0){if(typeof v==="number"||typeof v==="boolean")b[S]=v;else if(ArrayBuffer.isView(v))b[S]=v.slice();else b[S]=v.clone();return!0}else{let E=b[S];if(typeof v==="number"||typeof v==="boolean"){if(E!==v)return b[S]=v,!0}else if(ArrayBuffer.isView(v))return!0;else if(E.equals(v)===!1)return E.copy(v),!0}return!1}function _(v){let b=v.uniforms,S=0,E=16;for(let m=0,y=b.length;m<y;m++){let R=Array.isArray(b[m])?b[m]:[b[m]];for(let C=0,A=R.length;C<A;C++){let F=R[C],N=Array.isArray(F.value)?F.value:[F.value],D=Array.isArray(b[m])||Array.isArray(F.value),G=S;for(let O=0,Z=N.length;O<Z;O++){let V=N[O],re=x(V,D),Y=S%E,Q=Y%re.boundary,ee=Y+Q;if(S+=Q,ee!==0&&E-ee<re.storage)S+=E-ee;if(O===0)G=S;S+=re.storage}let B=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new B((S-G)/Float32Array.BYTES_PER_ELEMENT),F.__offset=G}}let M=S%E;if(M>0)S+=E-M;return v.__size=S,v.__cache={},this}function x(v,b){let S={boundary:0,storage:0};if(typeof v==="number"||typeof v==="boolean")S.boundary=4,S.storage=4;else if(v.isVector2)S.boundary=8,S.storage=8;else if(v.isVector3||v.isColor)S.boundary=16,S.storage=12;else if(v.isVector4)S.boundary=16,S.storage=16;else if(v.isMatrix3)S.boundary=16,S.storage=48;else if(v.isMatrix4)S.boundary=16,S.storage=64;else if(v.isTexture)$e("WebGLRenderer: Texture samplers can not be part of an uniforms group.");else if(ArrayBuffer.isView(v))S.boundary=16,S.storage=v.byteLength;else $e("WebGLRenderer: Unsupported uniform value type.",v);if(b===!0)S.boundary=16,S.storage=Math.ceil(S.storage/16)*16;return S}function p(v){let b=v.target;b.removeEventListener("dispose",p),e.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function g(){for(let v in s)e.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:g}}var _v=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Bi=null;function xv(){if(Bi===null)Bi=new os(_v,16,16,tr,ri),Bi.name="DFG_LUT",Bi.minFilter=un,Bi.magFilter=un,Bi.wrapS=Br,Bi.wrapT=Br,Bi.generateMipmaps=!1,Bi.needsUpdate=!0;return Bi}class yu{constructor(e={}){let{canvas:t=zf(),context:n=null,depth:i=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:d=vi}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;let _=d,x=new Set([th,eh,Qc]),p=new Set([vi,Ts,ko,Qs,jc,Jc]),g=new Uint32Array(4),v=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},S=null,E=null,M=[],m=[],y=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,C=!1,A=null,F=null,N=null,D=null;this._outputColorSpace=Es;let G=0,B=0,O=null,Z=-1,V=null,re=new bt,Y=new bt,Q=null,ee=new Me(0),H=0,he=t.width,de=t.height,fe=1,pe=null,Ge=null,xe=new bt(0,0,he,de),Ne=new bt(0,0,he,de),je=!1,ze=new Zs,Qe=new yl,Yt=!1,Ht=!1,Ln=new Ee,Ut=new I,Jt=new bt,rn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Qt=!1;function Vt(){return O===null?fe:1}let k=n;function qt(T,z){return t.getContext(T,z)}let yt,en,ae,Tt,Je,it,_n,P,w,q,ce,oe,ue,be,ne,se,ge,Be,U,ie,le,_e,Pe;try{let T={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:a,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:h};if("setAttribute"in t)t.setAttribute("data-engine",`three.js r${Zd}`);if(t.addEventListener("webglcontextlost",ye,!1),t.addEventListener("webglcontextrestored",at,!1),t.addEventListener("webglcontextcreationerror",Xe,!1),k===null){if(k=qt("webgl2",T),k===null)if(qt("webgl2"))throw Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.");else throw Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ie()}catch(T){throw t.removeEventListener("webglcontextlost",ye,!1),t.removeEventListener("webglcontextrestored",at,!1),t.removeEventListener("webglcontextcreationerror",Xe,!1),tt("WebGLRenderer: "+T.message),T}function Ie(){if(yt=new Cx(k),yt.init(),le=new uv(k,yt),en=new xx(k,yt,e,le),ae=new cv(k,yt),en.reversedDepthBuffer&&u)ae.buffers.depth.setReversed(!0);F=k.createFramebuffer(),N=k.createFramebuffer(),D=k.createFramebuffer(),Tt=new Lx(k),Je=new Zy,it=new hv(k,yt,ae,Je,en,le,Tt),_n=new Rx(R),P=new Pg(k),_e=new gx(k,P),w=new Ix(k,P,Tt,_e),q=new Nx(k,w,P,_e,Tt),Be=new Dx(k,en,it),ne=new yx(Je),ce=new Yy(R,_n,yt,en,_e,ne),oe=new mv(R,Je),ue=new jy,be=new iv(yt),ge=new mx(R,_n,ae,q,f,a),se=new lv(R,q,en),Pe=new gv(k,Tt,en,ae),U=new _x(k,yt,Tt),ie=new Px(k,yt,Tt),Tt.programs=ce.programs,R.capabilities=en,R.extensions=yt,R.properties=Je,R.renderLists=ue,R.shadowMap=se,R.state=ae,R.info=Tt}if(_!==vi)y=new Fx(_,t.width,t.height,o,i,s);let Ce=new Op(R,k);this.xr=Ce,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let T=yt.get("WEBGL_lose_context");if(T)T.loseContext()},this.forceContextRestore=function(){let T=yt.get("WEBGL_lose_context");if(T)T.restoreContext()},this.getPixelRatio=function(){return fe},this.setPixelRatio=function(T){if(T===void 0||T===fe)return;fe=T,this.setSize(he,de,!1)},this.getSize=function(T){return T.set(he,de)},this.setSize=function(T,z,J=!0){if(Ce.isPresenting){$e("WebGLRenderer: Can't change size while VR device is presenting.");return}if(he=T,de=z,t.width=Math.floor(T*fe),t.height=Math.floor(z*fe),J===!0)t.style.width=T+"px",t.style.height=z+"px";if(y!==null)y.setSize(t.width,t.height);this.setViewport(0,0,T,z)},this.getDrawingBufferSize=function(T){return T.set(he*fe,de*fe).floor()},this.setDrawingBufferSize=function(T,z,J){if(he=T,de=z,fe=J,t.width=Math.floor(T*J),t.height=Math.floor(z*J),y!==null)y.setSize(t.width,t.height);this.setViewport(0,0,T,z)},this.setEffects=function(T){if(_===vi){tt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let z=0;z<T.length;z++)if(T[z].isOutputPass===!0){$e("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}y.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(re)},this.getViewport=function(T){return T.copy(xe)},this.setViewport=function(T,z,J,W){if(T.isVector4)xe.set(T.x,T.y,T.z,T.w);else xe.set(T,z,J,W);ae.viewport(re.copy(xe).multiplyScalar(Vt()).round())},this.getScissor=function(T){return T.copy(Ne)},this.setScissor=function(T,z,J,W){if(T.isVector4)Ne.set(T.x,T.y,T.z,T.w);else Ne.set(T,z,J,W);ae.scissor(Y.copy(Ne).multiplyScalar(Vt()).round())},this.getScissorTest=function(){return je},this.setScissorTest=function(T){ae.setScissorTest(je=T)},this.setOpaqueSort=function(T){pe=T},this.setTransparentSort=function(T){Ge=T},this.getClearColor=function(T){return T.copy(ge.getClearColor())},this.setClearColor=function(){ge.setClearColor(...arguments)},this.getClearAlpha=function(){return ge.getClearAlpha()},this.setClearAlpha=function(){ge.setClearAlpha(...arguments)},this.clear=function(T=!0,z=!0,J=!0){let W=0;if(T){let K=!1;if(O!==null){let Ae=O.texture.format;K=x.has(Ae)}if(K){let Ae=O.texture.type,Oe=p.has(Ae),we=ge.getClearColor(),Le=ge.getClearAlpha(),Ye=we.r,et=we.g,_t=we.b;if(Oe)g[0]=Ye,g[1]=et,g[2]=_t,g[3]=Le,k.clearBufferuiv(k.COLOR,0,g);else v[0]=Ye,v[1]=et,v[2]=_t,v[3]=Le,k.clearBufferiv(k.COLOR,0,v)}else W|=k.COLOR_BUFFER_BIT}if(z)W|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0);if(J)W|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);if(W!==0)k.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),A=T},this.dispose=function(){if(t.removeEventListener("webglcontextlost",ye,!1),t.removeEventListener("webglcontextrestored",at,!1),t.removeEventListener("webglcontextcreationerror",Xe,!1),y!==null)y.dispose();ge.dispose(),ue.dispose(),be.dispose(),it.dispose(),Je.dispose(),_n.dispose(),q.dispose(),w.dispose(),_e.dispose(),Pe.dispose(),ce.dispose(),Ce.dispose(),Ce.removeEventListener("sessionstart",zs),Ce.removeEventListener("sessionend",va),Ti.stop()};function ye(T){T.preventDefault(),No("WebGLRenderer: Context Lost."),C=!0}function at(){No("WebGLRenderer: Context Restored."),C=!1;let T=Tt.autoReset,z=se.enabled,J=se.autoUpdate,W=se.needsUpdate,K=se.type;Ie(),Tt.autoReset=T,se.enabled=z,se.autoUpdate=J,se.needsUpdate=W,se.type=K}function Xe(T){tt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Re(T){let z=T.target;z.removeEventListener("dispose",Re),ut(z)}function ut(T){tn(T),Je.remove(T)}function tn(T){let z=Je.get(T).programs;if(z!==void 0){if(z.forEach(function(J){ce.releaseProgram(J)}),T.isShaderMaterial||T.isNodeMaterial)ce.releaseShaderCache(T)}}this.renderBufferDirect=function(T,z,J,W,K,Ae){if(z===null)z=rn;let Oe=K.isMesh&&K.matrixWorld.determinantAffine()<0,we=wa(T,z,J,W,K);ae.setMaterial(W,Oe);let Le=J.index,Ye=1;if(W.wireframe===!0){if(Le=w.getWireframeAttribute(J),Le===void 0)return;Ye=2}let et=J.drawRange,_t=J.attributes.position,ke=et.start*Ye,rt=(et.start+et.count)*Ye;if(Ae!==null)ke=Math.max(ke,Ae.start*Ye),rt=Math.min(rt,(Ae.start+Ae.count)*Ye);if(Le!==null)ke=Math.max(ke,0),rt=Math.min(rt,Le.count);else if(_t!==void 0&&_t!==null)ke=Math.max(ke,0),rt=Math.min(rt,_t.count);let zt=rt-ke;if(zt<0||zt===1/0)return;_e.setup(K,W,we,J,Le);let Ft,Et=U;if(Le!==null)Ft=P.get(Le),Et=ie,Et.setIndex(Ft);if(K.isMesh)if(W.wireframe===!0)ae.setLineWidth(W.wireframeLinewidth*Vt()),Et.setMode(k.LINES);else Et.setMode(k.TRIANGLES);else if(K.isLine){let xn=W.linewidth;if(xn===void 0)xn=1;if(ae.setLineWidth(xn*Vt()),K.isLineSegments)Et.setMode(k.LINES);else if(K.isLineLoop)Et.setMode(k.LINE_LOOP);else Et.setMode(k.LINE_STRIP)}else if(K.isPoints)Et.setMode(k.POINTS);else if(K.isSprite)Et.setMode(k.TRIANGLES);if(K.isBatchedMesh)if(!yt.get("WEBGL_multi_draw")){let{_multiDrawStarts:xn,_multiDrawCounts:Ve,_multiDrawCount:on}=K,ft=Le?P.get(Le).bytesPerElement:1,ui=Je.get(W).currentProgram.getUniforms();for(let nn=0;nn<on;nn++)ui.setValue(k,"_gl_DrawID",nn),Et.render(xn[nn]/ft,Ve[nn])}else Et.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else if(K.isInstancedMesh)Et.renderInstances(ke,zt,K.count);else if(J.isInstancedBufferGeometry){let xn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Ve=Math.min(J.instanceCount,xn);Et.renderInstances(ke,zt,Ve)}else Et.render(ke,zt)};function Dn(T,z,J,W){if(A!==null&&T.isNodeMaterial)A.setObject(W,T);if(Yt===!0)ne.setState(T,J,!1);if(T.transparent===!0&&T.side===xt&&T.forceSinglePass===!1)T.side=Cn,T.needsUpdate=!0,Wi(T,z,W),T.side=Pi,T.needsUpdate=!0,Wi(T,z,W),T.side=xt;else Wi(T,z,W)}this.compile=function(T,z,J=null){if(J===null)J=T;if(A!==null)A.renderStart(T,z,J);if(E=be.get(J),E.init(z),m.push(E),J.traverseVisible(function(K){if(K.isLight&&K.layers.test(z.layers)){if(E.pushLight(K),K.castShadow)E.pushShadow(K)}}),T!==J)T.traverseVisible(function(K){if(K.isLight&&K.layers.test(z.layers)){if(E.pushLight(K),K.castShadow)E.pushShadow(K)}});if(E.setupLights(),A!==null)A.updateLights(E.state.lightsArray);if(Ht=this.localClippingEnabled,Yt=ne.init(this.clippingPlanes,Ht),Yt===!0)ne.setGlobalState(this.clippingPlanes,z);if(A!==null)se.render(E.state.shadowsArray,J,z);let W=new Set;if(T.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;let Ae=K.material;if(Ae)if(Array.isArray(Ae))for(let Oe=0;Oe<Ae.length;Oe++){let we=Ae[Oe];Dn(we,J,z,K),W.add(we)}else Dn(Ae,J,z,K),W.add(Ae)}),E=m.pop(),A!==null)A.renderEnd();return W},this.compileAsync=function(T,z,J=null){let W=this.compile(T,z,J);return new Promise((K)=>{function Ae(){if(W.forEach(function(Oe){let Le=Je.get(Oe).currentProgram;if(Le===void 0||Le.isReady())W.delete(Oe)}),W.size===0){K(T);return}setTimeout(Ae,10)}if(yt.get("KHR_parallel_shader_compile")!==null)Ae();else setTimeout(Ae,10)})};let fo=null;function rc(T){if(fo)fo(T)}function zs(){Ti.stop()}function va(){Ti.start()}let Ti=new vp;if(Ti.setAnimationLoop(rc),typeof self<"u")Ti.setContext(self);this.setAnimationLoop=function(T){fo=T,Ce.setAnimationLoop(T),T===null?Ti.stop():Ti.start()},Ce.addEventListener("sessionstart",zs),Ce.addEventListener("sessionend",va),this.render=function(T,z){if(z!==void 0&&z.isCamera!==!0){tt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(A!==null)A.renderStart(T,z);let J=Ce.enabled===!0&&Ce.isPresenting===!0,W=y!==null&&(O===null||J)&&y.begin(R,O);if(T.matrixWorldAutoUpdate===!0)T.updateMatrixWorld();if(z.parent===null&&z.matrixWorldAutoUpdate===!0)z.updateMatrixWorld();if(Ce.enabled===!0&&Ce.isPresenting===!0&&(y===null||y.isCompositing()===!1)){if(Ce.cameraAutoUpdate===!0)Ce.updateCamera(z);z=Ce.getCamera()}if(T.isScene===!0)T.onBeforeRender(R,T,z,O);if(E=be.get(T,m.length),E.init(z),E.state.textureUnits=it.getTextureUnits(),m.push(E),Ln.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera)Qe.setFromArrayCamera(z);else ze.setFromProjectionMatrix(Ln,kh,z.reversedDepth);if(Ht=this.localClippingEnabled,Yt=ne.init(this.clippingPlanes,Ht),S=ue.get(T,M.length),S.init(),M.push(S),this.info.render.frame++,Ce.enabled===!0&&Ce.isPresenting===!0){let Oe=R.xr.getDepthSensingMesh();if(Oe!==null)pr(Oe,z,-1/0,R.sortObjects)}if(pr(T,z,0,R.sortObjects),S.finish(),A!==null)A.updateLights(E.state.lightsArray);if(R.sortObjects===!0)S.sort(pe,Ge);if(Qt=Ce.enabled===!1||Ce.isPresenting===!1||Ce.hasDepthSensing()===!1,Qt)ge.addToRenderList(S,T);if(this.info.autoReset===!0)this.info.reset();if(Yt===!0)ne.beginShadows();let K=E.state.shadowsArray;if(se.render(K,T,z),Yt===!0)ne.endShadows();if((W&&y.hasRenderPass())===!1){let{opaque:Oe,transmissive:we}=S;if(E.setupLights(),z.isArrayCamera){let Le=z.cameras;if(we.length>0)for(let Ye=0,et=Le.length;Ye<et;Ye++){let _t=Le[Ye];Sa(Oe,we,T,_t)}if(Qt)ge.render(T);for(let Ye=0,et=Le.length;Ye<et;Ye++){let _t=Le[Ye];Ma(S,T,_t,_t.viewport)}}else{if(we.length>0)Sa(Oe,we,T,z);if(Qt)ge.render(T);Ma(S,T,z)}}if(O!==null&&B===0)it.updateMultisampleRenderTarget(O),it.updateRenderTargetMipmap(O);if(W)y.end(R);if(T.isScene===!0)T.onAfterRender(R,T,z);if(_e.resetDefaultState(),Z=-1,V=null,m.pop(),m.length>0){if(E=m[m.length-1],it.setTextureUnits(E.state.textureUnits),Yt===!0)ne.setGlobalState(R.clippingPlanes,E.state.camera)}else E=null;if(M.pop(),M.length>0)S=M[M.length-1];else S=null;if(A!==null)A.renderEnd()};function pr(T,z,J,W){if(T.visible===!1)return;if(T.layers.test(z.layers)){if(T.isGroup)J=T.renderOrder;else if(T.isLOD){if(T.autoUpdate===!0)T.update(z)}else if(T.isLight){if(E.pushLight(T),T.castShadow)E.pushShadow(T)}else if(T.isSprite){let Oe=z.isArrayCamera?Qe:ze;if(!T.frustumCulled||T.intersectsFrustum(Oe)){if(W)Jt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ln);let we=q.update(T),Le=T.material;if(Le.visible)S.push(T,we,Le,J,Jt.z,null,z)}}else if(T.isMesh||T.isLine||T.isPoints){let Oe=z.isArrayCamera?Qe:ze;if(!T.frustumCulled||T.intersectsFrustum(Oe)){let we=q.update(T),Le=T.material;if(W){if(T.boundingSphere!==void 0){if(T.boundingSphere===null)T.computeBoundingSphere();Jt.copy(T.boundingSphere.center)}else{if(we.boundingSphere===null)we.computeBoundingSphere();Jt.copy(we.boundingSphere.center)}Jt.applyMatrix4(T.matrixWorld).applyMatrix4(Ln)}if(Array.isArray(Le)){let Ye=we.groups;for(let et=0,_t=Ye.length;et<_t;et++){let ke=Ye[et],rt=Le[ke.materialIndex];if(rt&&rt.visible)S.push(T,we,rt,J,Jt.z,ke,z)}}else if(Le.visible)S.push(T,we,Le,J,Jt.z,null,z)}}}let Ae=T.children;for(let Oe=0,we=Ae.length;Oe<we;Oe++)pr(Ae[Oe],z,J,W)}function Ma(T,z,J,W){let{opaque:K,transmissive:Ae,transparent:Oe}=T;if(E.setupLightsView(J),Yt===!0)ne.setGlobalState(R.clippingPlanes,J);if(W)ae.viewport(re.copy(W));if(K.length>0)ks(K,z,J);if(Ae.length>0)ks(Ae,z,J);if(Oe.length>0)ks(Oe,z,J);ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function Sa(T,z,J,W){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[W.id]===void 0){let ke=yt.has("EXT_color_buffer_half_float")||yt.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[W.id]=new oi(1,1,{generateMipmaps:!0,type:ke?ri:vi,minFilter:yi,samples:Math.max(4,en.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pt.workingColorSpace})}let Ae=E.state.transmissionRenderTarget[W.id],Oe=W.viewport||re;Ae.setSize(Oe.z*R.transmissionResolutionScale,Oe.w*R.transmissionResolutionScale);let we=R.getRenderTarget(),Le=R.getActiveCubeFace(),Ye=R.getActiveMipmapLevel();if(R.setRenderTarget(Ae),R.getClearColor(ee),H=R.getClearAlpha(),H<1)R.setClearColor(16777215,0.5);if(R.clear(),Qt)ge.render(J);let et=R.toneMapping;R.toneMapping=Li;let _t=W.viewport;if(W.viewport!==void 0)W.viewport=void 0;if(E.setupLightsView(W),Yt===!0)ne.setGlobalState(R.clippingPlanes,W);if(ks(T,J,W),it.updateMultisampleRenderTarget(Ae),it.updateRenderTargetMipmap(Ae),yt.has("WEBGL_multisampled_render_to_texture")===!1){let ke=!1;for(let rt=0,zt=z.length;rt<zt;rt++){let Ft=z[rt],{object:Et,geometry:xn,material:Ve,group:on}=Ft;if(Ve.side===xt&&Et.layers.test(W.layers)){let ft=Ve.side;Ve.side=Cn,Ve.needsUpdate=!0,po(Et,J,W,xn,Ve,on),Ve.side=ft,Ve.needsUpdate=!0,ke=!0}}if(ke===!0)it.updateMultisampleRenderTarget(Ae),it.updateRenderTargetMipmap(Ae)}if(R.setRenderTarget(we,Le,Ye),R.setClearColor(ee,H),_t!==void 0)W.viewport=_t;R.toneMapping=et}function ks(T,z,J){let W=z.isScene===!0?z.overrideMaterial:null;for(let K=0,Ae=T.length;K<Ae;K++){let Oe=T[K],{object:we,geometry:Le,group:Ye}=Oe,et=Oe.material;if(et.allowOverride===!0&&W!==null)et=W;if(we.layers.test(J.layers))po(we,z,J,Le,et,Ye)}}function po(T,z,J,W,K,Ae){if(A!==null&&K.isNodeMaterial)A.setObject(T,K);if(T.onBeforeRender(R,z,J,W,K,Ae),T.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),K.onBeforeRender(R,z,J,W,T,Ae),K.transparent===!0&&K.side===xt&&K.forceSinglePass===!1)K.side=Cn,K.needsUpdate=!0,R.renderBufferDirect(J,z,W,K,T,Ae),K.side=Pi,K.needsUpdate=!0,R.renderBufferDirect(J,z,W,K,T,Ae),K.side=xt;else R.renderBufferDirect(J,z,W,K,T,Ae);T.onAfterRender(R,z,J,W,K,Ae)}function Nn(T){let z=0;for(let J of T)if(J.texture!==null)z++;return z}function Wi(T,z,J){if(z.isScene!==!0)z=rn;let W=Je.get(T),K=E.state.lights,Ae=E.state.shadowsArray,Oe=K.state.version,we=ce.getParameters(T,K.state,Ae,z,J,E.state.lightProbeGridArray),Le=ce.getProgramCacheKey(we),Ye=W.programs;W.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?z.environment:null,W.fog=z.fog;let et=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;if(W.envMap=_n.get(T.envMap||W.environment,et),W.envMapRotation=W.environment!==null&&T.envMap===null?z.environmentRotation:T.envMapRotation,Ye===void 0)T.addEventListener("dispose",Re),Ye=new Map,W.programs=Ye,W.programVariants=new Map;let _t=Ye.get(Le);if(_t!==void 0){if(W.currentProgram===_t&&W.lightsStateVersion===Oe)return Jn(T,we),_t}else{if(we.uniforms=ce.getUniforms(T),A!==null&&T.isNodeMaterial)A.build(T,J,we);T.onBeforeCompile(we,R),_t=ce.acquireProgram(we,Le),Ye.set(Le,_t),W.uniforms=we.uniforms}let ke=W.uniforms;if(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)ke.clippingPlanes=ne.uniform;if(Jn(T,we),W.needsLights=Ta(T),W.lightsStateVersion=Oe,W.needsLights)ke.ambientLightColor.value=K.state.ambient,ke.sunLights.value=K.state.sun,ke.sunLightShadows.value=K.state.sunShadow,ke.directionalLights.value=K.state.directional,ke.directionalLightShadows.value=K.state.directionalShadow,ke.spotLights.value=K.state.spot,ke.spotLightShadows.value=K.state.spotShadow,ke.rectAreaLights.value=K.state.rectArea,ke.ltc_1.value=K.state.rectAreaLTC1,ke.ltc_2.value=K.state.rectAreaLTC2,ke.pointLights.value=K.state.point,ke.pointLightShadows.value=K.state.pointShadow,ke.hemisphereLights.value=K.state.hemi,ke.sunShadowMatrix.value=K.state.sunShadowMatrix,ke.sunShadowCascade.value=K.state.sunShadowCascade,ke.directionalShadowMatrix.value=K.state.directionalShadowMatrix,ke.spotLightMatrix.value=K.state.spotLightMatrix,ke.spotLightMap.value=K.state.spotLightMap,ke.pointShadowMatrix.value=K.state.pointShadowMatrix;return W.numLightProbeGrids=Nn(E.state.lightProbeGridArray),W.currentProgram=_t,W.uniformsList=null,_t}function ba(T,z,J,W,K){let Ae=Je.get(T),Oe=Ae.currentProgram.id+","+W+","+K,we=Ae.programVariants.get(Oe);if(we===void 0)we=Wi(T,z,J),Ae.programVariants.set(Oe,we);else Ae.currentProgram=we,Ae.uniformsList=null,Ae.outputColorSpace=W,Ae.toneMapping=K;return we}function Hs(T){if(T.uniformsList===null){let z=T.currentProgram.getUniforms();T.uniformsList=la.seqWithValue(z.seq,T.uniforms)}return T.uniformsList}function Jn(T,z){let J=Je.get(T);J.outputColorSpace=z.outputColorSpace,J.batching=z.batching,J.batchingColor=z.batchingColor,J.instancing=z.instancing,J.instancingColor=z.instancingColor,J.instancingMorph=z.instancingMorph,J.skinning=z.skinning,J.morphTargets=z.morphTargets,J.morphNormals=z.morphNormals,J.morphColors=z.morphColors,J.morphTargetsCount=z.morphTargetsCount,J.numClippingPlanes=z.numClippingPlanes,J.numIntersection=z.numClipIntersection,J.vertexAlphas=z.vertexAlphas,J.vertexTangents=z.vertexTangents,J.toneMapping=z.toneMapping}function wa(T,z,J,W,K){if(z.isScene!==!0)z=rn;it.resetTextureUnits();let Ae=z.fog,Oe=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?z.environment:null,we=O===null?R.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:pt.workingColorSpace,Le=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Ye=_n.get(W.envMap||Oe,Le),et=W.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,_t=!!J.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),ke=!!J.morphAttributes.position,rt=!!J.morphAttributes.normal,zt=!!J.morphAttributes.color,Ft=Li;if(W.toneMapped){if(O===null||O.isXRRenderTarget===!0)Ft=R.toneMapping}let Et=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,xn=Et!==void 0?Et.length:0,Ve=Je.get(W),on=E.state.lights;if(Yt===!0){if(Ht===!0||T!==V){let kt=T===V&&W.id===Z;ne.setState(W,T,kt)}}let ft=!1,ui=!1;if(W.version===Ve.__version){if(Ve.needsLights&&Ve.lightsStateVersion!==on.state.version)ft=!0;else if(K.isBatchedMesh&&Ve.batching===!1)ft=!0;else if(!K.isBatchedMesh&&Ve.batching===!0)ft=!0;else if(K.isBatchedMesh&&Ve.batchingColor===!0&&K._colorsTexture===null)ft=!0;else if(K.isBatchedMesh&&Ve.batchingColor===!1&&K._colorsTexture!==null)ft=!0;else if(K.isInstancedMesh&&Ve.instancing===!1)ft=!0;else if(!K.isInstancedMesh&&Ve.instancing===!0)ft=!0;else if(K.isSkinnedMesh&&Ve.skinning===!1)ft=!0;else if(!K.isSkinnedMesh&&Ve.skinning===!0)ft=!0;else if(K.isInstancedMesh&&Ve.instancingColor===!0&&K.instanceColor===null)ft=!0;else if(K.isInstancedMesh&&Ve.instancingColor===!1&&K.instanceColor!==null)ft=!0;else if(K.isInstancedMesh&&Ve.instancingMorph===!0&&K.morphTexture===null)ft=!0;else if(K.isInstancedMesh&&Ve.instancingMorph===!1&&K.morphTexture!==null)ft=!0;else if(Ve.envMap!==Ye)ft=!0;else if(W.fog===!0&&Ve.fog!==Ae)ft=!0;else if(Ve.numClippingPlanes!==void 0&&(Ve.numClippingPlanes!==ne.numPlanes||Ve.numIntersection!==ne.numIntersection))ft=!0;else if(Ve.vertexAlphas!==et)ft=!0;else if(Ve.vertexTangents!==_t)ft=!0;else if(Ve.morphTargets!==ke)ft=!0;else if(Ve.morphNormals!==rt)ft=!0;else if(Ve.morphColors!==zt)ft=!0;else if(Ve.morphTargetsCount!==xn)ft=!0;else if(Ve.numLightProbeGrids!==Nn(E.state.lightProbeGridArray))ft=!0;else if(Ve.outputColorSpace!==we||Ve.toneMapping!==Ft)ui=!0}else ft=!0,Ve.__version=W.version;let nn=Ve.currentProgram;if(ft===!0||ui===!0){if(nn=ui===!0?ba(W,z,K,we,Ft):Wi(W,z,K),A&&W.isNodeMaterial)A.onUpdateProgram(W,nn,Ve)}let ms=!1,di=!1,Xi=!1,vt=nn.getUniforms(),sn=Ve.uniforms;if(ae.useProgram(nn.program))ms=!0,di=!0,Xi=!0;if(W.id!==Z)Z=W.id,di=!0;if(ms||V!==T){if(ae.buffers.depth.getReversed()&&T.reversedDepth!==!0)T._reversedDepth=!0,T.updateProjectionMatrix();vt.setValue(k,"projectionMatrix",T.projectionMatrix),vt.setValue(k,"viewMatrix",T.matrixWorldInverse);let Zt=vt.map.cameraPosition;if(Zt!==void 0)Zt.setValue(k,Ut.setFromMatrixPosition(T.matrixWorld));if(en.logarithmicDepthBuffer)vt.setValue(k,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2));if(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)vt.setValue(k,"isOrthographic",T.isOrthographicCamera===!0);if(V!==T)V=T,di=!0,Xi=!0}if(Ve.needsLights){if(on.state.sunShadowMap.length>0)vt.setValue(k,"sunShadowMap",on.state.sunShadowMap,it);if(on.state.directionalShadowMap.length>0)vt.setValue(k,"directionalShadowMap",on.state.directionalShadowMap,it);if(on.state.spotShadowMap.length>0)vt.setValue(k,"spotShadowMap",on.state.spotShadowMap,it);if(on.state.pointShadowMap.length>0)vt.setValue(k,"pointShadowMap",on.state.pointShadowMap,it)}if(K.isSkinnedMesh){vt.setOptional(k,K,"bindMatrix"),vt.setOptional(k,K,"bindMatrixInverse");let kt=K.skeleton;if(kt){if(kt.boneTexture===null)kt.computeBoneTexture();vt.setValue(k,"boneTexture",kt.boneTexture,it)}}if(K.isBatchedMesh){if(vt.setOptional(k,K,"batchingTexture"),vt.setValue(k,"batchingTexture",K._matricesTexture,it),vt.setOptional(k,K,"batchingIdTexture"),vt.setValue(k,"batchingIdTexture",K._indirectTexture,it),vt.setOptional(k,K,"batchingColorTexture"),K._colorsTexture!==null)vt.setValue(k,"batchingColorTexture",K._colorsTexture,it)}let Un=J.morphAttributes;if(Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)Be.update(K,J,nn);if(di||Ve.receiveShadow!==K.receiveShadow)Ve.receiveShadow=K.receiveShadow,vt.setValue(k,"receiveShadow",K.receiveShadow);if((W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&z.environment!==null)sn.envMapIntensity.value=z.environmentIntensity;if(sn.dfgLUT!==void 0)sn.dfgLUT.value=xv();if(di){if(vt.setValue(k,"toneMappingExposure",R.toneMappingExposure),Ve.needsLights)mo(sn,Xi);if(Ae&&W.fog===!0)oe.refreshFogUniforms(sn,Ae);if(oe.refreshMaterialUniforms(sn,W,fe,de,E.state.transmissionRenderTarget[T.id]),Ve.needsLights&&Ve.numLightProbeGrids>0){let kt=b,Zt=0;for(let En of E.state.lightProbeGridArray){if(En.texture===null)continue;kt.textures[Zt]=En.texture,kt.min[Zt]=En.boundingBox.min,kt.max[Zt]=En.boundingBox.max,kt.resolution[Zt]=En.resolution,kt.intensity[Zt]=En.intensity,Zt++}for(let En in kt)kt[En].length=Zt;sn.probesSH.value=kt.textures,sn.probesMin.value=kt.min,sn.probesMax.value=kt.max,sn.probesResolution.value=kt.resolution,sn.probesIntensity.value=kt.intensity}la.upload(k,Hs(Ve),sn,it)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0)la.upload(k,Hs(Ve),sn,it),W.uniformsNeedUpdate=!1;if(W.isSpriteMaterial)vt.setValue(k,"center",K.center);if(vt.setValue(k,"modelViewMatrix",K.modelViewMatrix),vt.setValue(k,"normalMatrix",K.normalMatrix),vt.setValue(k,"modelMatrix",K.matrixWorld),W.uniformsGroups!==void 0){let kt=W.uniformsGroups;for(let Zt=0,En=kt.length;Zt<En;Zt++){let gs=kt[Zt];Pe.update(gs,nn),Pe.bind(gs,nn)}}return nn}function mo(T,z){T.ambientLightColor.needsUpdate=z,T.sunLights.needsUpdate=z,T.sunLightShadows.needsUpdate=z,T.directionalLights.needsUpdate=z,T.directionalLightShadows.needsUpdate=z,T.pointLights.needsUpdate=z,T.pointLightShadows.needsUpdate=z,T.spotLights.needsUpdate=z,T.spotLightShadows.needsUpdate=z,T.rectAreaLights.needsUpdate=z,T.hemisphereLights.needsUpdate=z}function Ta(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return B},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(T,z,J){let W=Je.get(T);if(W.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1)W.__useRenderToTexture=!1;Je.get(T.texture).__webglTexture=z,Je.get(T.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:J,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,z){let J=Je.get(T);J.__webglFramebuffer=z,J.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(T,z=0,J=0){O=T,G=z,B=J;let W=null,K=!1,Ae=!1;if(T){let we=Je.get(T);if(we.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(k.FRAMEBUFFER,we.__webglFramebuffer),re.copy(T.viewport),Y.copy(T.scissor),Q=T.scissorTest,ae.viewport(re),ae.scissor(Y),ae.setScissorTest(Q),Z=-1;return}else if(we.__webglFramebuffer===void 0)it.setupRenderTarget(T);else if(we.__hasExternalTextures)it.rebindTextures(T,Je.get(T.texture).__webglTexture,Je.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let et=T.depthTexture;if(we.__boundDepthTexture!==et){if(et!==null&&Je.has(et)&&(T.width!==et.image.width||T.height!==et.image.height))throw Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");it.setupDepthRenderbuffer(T)}}let Le=T.texture;if(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)Ae=!0;let Ye=Je.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget){if(Array.isArray(Ye[z]))W=Ye[z][J];else W=Ye[z];K=!0}else if(T.samples>0&&it.useMultisampledRTT(T)===!1)W=Je.get(T).__webglMultisampledFramebuffer;else if(Array.isArray(Ye))W=Ye[J];else W=Ye;re.copy(T.viewport),Y.copy(T.scissor),Q=T.scissorTest}else re.copy(xe).multiplyScalar(fe).round(),Y.copy(Ne).multiplyScalar(fe).round(),Q=je;if(J!==0)W=F;if(ae.bindFramebuffer(k.FRAMEBUFFER,W))ae.drawBuffers(T,W);if(ae.viewport(re),ae.scissor(Y),ae.setScissorTest(Q),K){let we=Je.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+z,we.__webglTexture,J)}else if(Ae){let we=z;for(let Le=0;Le<T.textures.length;Le++){let Ye=Je.get(T.textures[Le]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+Le,Ye.__webglTexture,J,we)}}else if(T!==null&&J!==0){let we=Je.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,we.__webglTexture,J)}Z=-1};function go(T){let z=Je.get(T);if(z.__readFormat!==T.format||z.__readType!==T.type)z.__readFormat=T.format,z.__readType=T.type,z.__formatReadable=en.textureFormatReadable(T.format),z.__typeReadable=en.textureTypeReadable(T.type);return z}if(this.readRenderTargetPixels=function(T,z,J,W,K,Ae,Oe,we=0){if(!(T&&T.isWebGLRenderTarget)){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Le=Je.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Oe!==void 0)Le=Le[Oe];if(Array.isArray(Le))Le=Le[0];if(Le){let Ye=ae.getBoundFramebuffer(k.READ_FRAMEBUFFER);ae.bindFramebuffer(k.READ_FRAMEBUFFER,Le);try{let et=T.textures[we],_t=et.format,ke=et.type;if(T.textures.length>1)k.readBuffer(k.COLOR_ATTACHMENT0+we);let rt=go(et);if(rt.__formatReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(rt.__typeReadable===!1){tt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(z>=0&&z<=T.width-W&&(J>=0&&J<=T.height-K))k.readPixels(z,J,W,K,le.convert(_t),le.convert(ke),Ae)}finally{ae.bindFramebuffer(k.READ_FRAMEBUFFER,Ye)}}},this.readRenderTargetPixelsAsync=async function(T,z,J,W,K,Ae,Oe,we=0){if(!(T&&T.isWebGLRenderTarget))throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Le=Je.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Oe!==void 0)Le=Le[Oe];if(Array.isArray(Le))Le=Le[0];if(Le)if(z>=0&&z<=T.width-W&&(J>=0&&J<=T.height-K)){let Ye=ae.getBoundFramebuffer(k.READ_FRAMEBUFFER);ae.bindFramebuffer(k.READ_FRAMEBUFFER,Le);let et=T.textures[we],_t=et.format,ke=et.type;if(T.textures.length>1)k.readBuffer(k.COLOR_ATTACHMENT0+we);let rt=go(et);if(rt.__formatReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(rt.__typeReadable===!1)throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let zt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,zt),k.bufferData(k.PIXEL_PACK_BUFFER,Ae.byteLength,k.STREAM_READ),k.readPixels(z,J,W,K,le.convert(_t),le.convert(ke),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),ae.bindFramebuffer(k.READ_FRAMEBUFFER,Ye);let Ft=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Hf(k,Ft,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,zt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Ae),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(zt),k.deleteSync(Ft),Ae}else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,z=null,J=0){let W=Math.pow(2,-J),K=Math.floor(T.image.width*W),Ae=Math.floor(T.image.height*W),Oe=z!==null?z.x:0,we=z!==null?z.y:0;it.setTexture2D(T,0),ae.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,J,0,0,Oe,we,K,Ae),ae.unbindTexture()},this.copyTextureToTexture=function(T,z,J=null,W=null,K=0,Ae=0){let Oe,we,Le,Ye,et,_t,ke,rt,zt,Ft=T.isCompressedTexture?T.mipmaps[Ae]:T.image;if(J!==null)Oe=J.max.x-J.min.x,we=J.max.y-J.min.y,Le=J.isBox3?J.max.z-J.min.z:1,Ye=J.min.x,et=J.min.y,_t=J.isBox3?J.min.z:0;else{let vt=Math.pow(2,-K);if(Oe=Math.floor(T.width*vt),we=Math.floor(T.height*vt),T.isDataArrayTexture)Le=Ft.depth;else if(T.isData3DTexture)Le=Math.floor(Ft.depth*vt);else Le=1;Ye=0,et=0,_t=0}if(W!==null)ke=W.x,rt=W.y,zt=W.z;else ke=0,rt=0,zt=0;let Et=le.convert(z.format),xn=le.convert(z.type),Ve;if(z.isData3DTexture)it.setTexture3D(z,0),Ve=k.TEXTURE_3D;else if(z.isDataArrayTexture||z.isCompressedArrayTexture)it.setTexture2DArray(z,0),Ve=k.TEXTURE_2D_ARRAY;else it.setTexture2D(z,0),Ve=k.TEXTURE_2D;ae.activeTexture(k.TEXTURE0),ae.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,z.flipY),ae.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),ae.pixelStorei(k.UNPACK_ALIGNMENT,z.unpackAlignment);let on=ae.getParameter(k.UNPACK_ROW_LENGTH),ft=ae.getParameter(k.UNPACK_IMAGE_HEIGHT),ui=ae.getParameter(k.UNPACK_SKIP_PIXELS),nn=ae.getParameter(k.UNPACK_SKIP_ROWS),ms=ae.getParameter(k.UNPACK_SKIP_IMAGES);ae.pixelStorei(k.UNPACK_ROW_LENGTH,Ft.width),ae.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ft.height),ae.pixelStorei(k.UNPACK_SKIP_PIXELS,Ye),ae.pixelStorei(k.UNPACK_SKIP_ROWS,et),ae.pixelStorei(k.UNPACK_SKIP_IMAGES,_t);let di=T.isDataArrayTexture||T.isData3DTexture,Xi=z.isDataArrayTexture||z.isData3DTexture;if(T.isDepthTexture){let vt=Je.get(T),sn=Je.get(z),Un=Je.get(vt.__renderTarget),kt=Je.get(sn.__renderTarget);ae.bindFramebuffer(k.READ_FRAMEBUFFER,Un.__webglFramebuffer),ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,kt.__webglFramebuffer);for(let Zt=0;Zt<Le;Zt++){if(di)k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Je.get(T).__webglTexture,K,_t+Zt),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Je.get(z).__webglTexture,Ae,zt+Zt);k.blitFramebuffer(Ye,et,Ye+Oe,et+we,ke,rt,ke+Oe,rt+we,k.DEPTH_BUFFER_BIT,k.NEAREST)}ae.bindFramebuffer(k.READ_FRAMEBUFFER,null),ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(K!==0||T.isRenderTargetTexture||Je.has(T)){let vt=Je.get(T),sn=Je.get(z);ae.bindFramebuffer(k.READ_FRAMEBUFFER,N),ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,D);for(let Un=0;Un<Le;Un++){if(di)k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,vt.__webglTexture,K,_t+Un);else k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,vt.__webglTexture,K);if(Xi)k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,sn.__webglTexture,Ae,zt+Un);else k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,sn.__webglTexture,Ae);if(K!==0)k.blitFramebuffer(Ye,et,Ye+Oe,et+we,ke,rt,ke+Oe,rt+we,k.COLOR_BUFFER_BIT,k.NEAREST);else if(Xi)k.copyTexSubImage3D(Ve,Ae,ke,rt,zt+Un,Ye,et,Oe,we);else k.copyTexSubImage2D(Ve,Ae,ke,rt,Ye,et,Oe,we)}ae.bindFramebuffer(k.READ_FRAMEBUFFER,null),ae.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(Xi)if(T.isDataTexture||T.isData3DTexture)k.texSubImage3D(Ve,Ae,ke,rt,zt,Oe,we,Le,Et,xn,Ft.data);else if(z.isCompressedArrayTexture)k.compressedTexSubImage3D(Ve,Ae,ke,rt,zt,Ft.width,Ft.height,Le,Et,Ft.data);else k.texSubImage3D(Ve,Ae,ke,rt,zt,Oe,we,Le,Et,xn,Ft);else if(T.isDataTexture)k.texSubImage2D(k.TEXTURE_2D,Ae,ke,rt,Oe,we,Et,xn,Ft.data);else if(T.isCompressedTexture)k.compressedTexSubImage2D(k.TEXTURE_2D,Ae,ke,rt,Ft.width,Ft.height,Et,Ft.data);else k.texSubImage2D(k.TEXTURE_2D,Ae,ke,rt,Oe,we,Et,xn,Ft);if(ae.pixelStorei(k.UNPACK_ROW_LENGTH,on),ae.pixelStorei(k.UNPACK_IMAGE_HEIGHT,ft),ae.pixelStorei(k.UNPACK_SKIP_PIXELS,ui),ae.pixelStorei(k.UNPACK_SKIP_ROWS,nn),ae.pixelStorei(k.UNPACK_SKIP_IMAGES,ms),Ae===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0)k.generateMipmap(Ve);ae.unbindTexture()},this.initRenderTarget=function(T){if(Je.get(T).__webglFramebuffer===void 0)it.setupRenderTarget(T)},this.initTexture=function(T){if(T.isCubeTexture)it.setTextureCube(T,0);else if(T.isData3DTexture)it.setTexture3D(T,0);else if(T.isDataArrayTexture||T.isCompressedArrayTexture)it.setTexture2DArray(T,0);else it.setTexture2D(T,0);ae.unbindTexture()},this.resetState=function(){G=0,B=0,O=null,ae.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kh}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=pt._getUnpackColorSpace()}}var ca=async(e)=>typeof e==="string"?(await fetch(e)).arrayBuffer():e;async function zp(e){let t=await fetch(e);if(!t.ok)throw Error("No bird: "+t.status);let n=await new Response(t.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),i=new DataView(n).getUint32(0,!0),s=JSON.parse(new TextDecoder().decode(new Uint8Array(n,4,i))),r=4+i,o=(a)=>n.slice(r+s.parts[a][0],r+s.parts[a][0]+s.parts[a][1]);return{model:vv(s,new Uint8Array(n,r)),fur:o("fur"),feathers:o("feathers"),rig:s.rig}}function yv(e,t,n,i){let s=new Int32Array(n),r=0;for(let o=0;o<n;o++){let a=e[t+o]|(i?e[t+n+o]<<8:0);r+=a>>1^-(a&1),s[o]=r}return s}function vv(e,t){let n=new Wt,i=e.nodes.map((r)=>{let o=r.joint?new Fi:new Xt;return o.name=r.name,o.position.fromArray(r.t),o.quaternion.fromArray(r.r),o});e.nodes.forEach((r,o)=>(r.up<0?n:i[r.up]).add(i[o]));let s=new as(e.joints.map((r)=>i[r]),e.inverse.map((r)=>new Ee().fromArray(r)));for(let r of e.meshes){let{n:o,t:a}=r,l=new At,c=r.at,h=(b,S)=>{let E=yv(t,c,b,S);return c+=b*(S?2:1),E},u=new Float32Array(o*3),d=new Float32Array(o*3),f=new Float32Array(o*3),_=new Uint8Array(o*4),x=new Float32Array(o*4);for(let b=0;b<3;b++){let S=h(o,!0);for(let E=0;E<o;E++)u[E*3+b]=r.min[b]+S[E]/16383*r.span[b]}for(let b=0;b<3;b++){let S=h(o,r.shiny);for(let E=0;E<o;E++)d[E*3+b]=S[E]/(r.shiny?16383:63)}for(let b=0;b<r.tones;b++){let S=h(o);for(let E=0;E<o;E++){let M=(S[E]/127)**2;if(r.tones===1)f.fill(M,E*3,E*3+3);else f[E*3+b]=M}}for(let b=0;b<r.slots;b++){let S=h(o),E=h(o);for(let M=0;M<o;M++)_[M*4+b]=S[M],x[M*4+b]=E[M]/100}let p=h(a*3,!0),g=new(o>65535?Uint32Array:Uint16Array)(a*3);g.set(p),l.setAttribute("position",new mt(u,3)),l.setAttribute("normal",new mt(d,3)),l.setAttribute("color",new mt(f,3)),l.setAttribute("skinIndex",new mt(_,4)),l.setAttribute("skinWeight",new mt(x,4)),l.setIndex(new mt(g,1));let v=new As(l,new dn({name:r.name,color:new Me().fromArray(r.color),roughness:r.rough,vertexColors:!0}));v.name=r.name,v.normalizeSkinWeights(),n.add(v),v.bind(s,new Ee)}return n}function ar(e){let t=e.attributes.position,n=e.attributes.normal,i=e.index?.array;if(!i||!n||t.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute||!(t.array instanceof Float32Array)||!(n.array instanceof Float32Array))return void e.computeVertexNormals();let s=t.array,r=n.array;r.fill(0);for(let o=0;o<i.length;o+=3){let a=i[o]*3,l=i[o+1]*3,c=i[o+2]*3,h=s[l],u=s[l+1],d=s[l+2],f=s[c]-h,_=s[c+1]-u,x=s[c+2]-d,p=s[a]-h,g=s[a+1]-u,v=s[a+2]-d,b=_*v-x*g,S=x*p-f*v,E=f*g-_*p;r[a]+=b,r[a+1]+=S,r[a+2]+=E,r[l]+=b,r[l+1]+=S,r[l+2]+=E,r[c]+=b,r[c+1]+=S,r[c+2]+=E}for(let o=0;o<r.length;o+=3){let a=Math.sqrt(r[o]*r[o]+r[o+1]*r[o+1]+r[o+2]*r[o+2])||1;r[o]/=a,r[o+1]/=a,r[o+2]/=a}n.needsUpdate=!0}var Fs=0.008333333333333333,wn=()=>new I,fa=It.clamp,qe=wn(),Bt=wn(),mn=wn(),Qr=wn(),ha=new wt,Mv=new wt,Sv=new wt,kp=new Ee,me=(e,t,n)=>{let i=fa((n-e)/(t-e),0,1);return i*i*(3-2*i)},lr=(e,t)=>Math.exp(-((e/t)**2));class Mu{constructor(e,t,n){Object.assign(this,{cols:e,rows:t,damp:0.955,give:1.05,max:0.2,fall:0.0006},n);let i=e*t;this.p=new Float32Array(i*3),this.o=new Float32Array(i*3),this.q=new Float32Array(i*3),this.lh=new Float32Array(i),this.lv=new Float32Array(i),this.fresh=!0}settle(){this.p.set(this.q),this.o.set(this.q),this.fresh=!1}measure(){let{cols:e,rows:t,q:n}=this,i=(s,r)=>Math.hypot(n[s]-n[r],n[s+1]-n[r+1],n[s+2]-n[r+2]);for(let s=0;s<t;s++)for(let r=0;r<e;r++){let o=s*e+r;this.lh[o]=i(o*3,(s*e+(r+1)%e)*3),this.lv[o]=s<t-1?i(o*3,(o+e)*3):0}}step(e,t){if(this.fresh)this.settle();let{cols:n,rows:i,p:s,o:r,q:o}=this;for(let l=0;l<i;l++){let c=e(l/(i-1));for(let h=0;h<n;h++){let u=(l*n+h)*3;for(let d=0;d<3;d++){let f=(s[u+d]-r[u+d])*this.damp;r[u+d]=s[u+d],s[u+d]+=f+(o[u+d]-s[u+d])*c}s[u+1]-=this.fall*(1-c),s[u]+=t*(1-c)}}let a=(l,c,h,u,d)=>{let f=s[c]-s[l],_=s[c+1]-s[l+1],x=s[c+2]-s[l+2],p=Math.hypot(f,_,x)||0.000001,g=p>h*this.give?h*this.give:p<h*0.62?h*0.62:p;if(g===p)return;let v=(p-g)/p;s[l]+=f*v*u,s[l+1]+=_*v*u,s[l+2]+=x*v*u,s[c]-=f*v*d,s[c+1]-=_*v*d,s[c+2]-=x*v*d};for(let l=0;l<2;l++)for(let c=0;c<i;c++)for(let h=0;h<n;h++){let u=c*n+h;if(a(u*3,(c*n+(h+1)%n)*3,this.lh[u],0.5,0.5),c<i-1)a(u*3,(u+n)*3,this.lv[u],c?0.5:0,c?0.5:1)}for(let l=0;l<s.length;l+=3){let c=s[l]-o[l],h=s[l+1]-o[l+1],u=s[l+2]-o[l+2],d=Math.hypot(c,h,u);if(d>this.max){let f=this.max/d;s[l]=o[l]+c*f,s[l+1]=o[l+1]+h*f,s[l+2]=o[l+2]+u*f}}}}class Su extends Mu{constructor(){super(40,11,{max:0.09});this.drift=[wn(),wn()],this.rest=new Float32Array(this.p.length),this.half=new Uint16Array(1760);for(let e=0;e<11;e++)for(let t=0;t<40;t++){let n=2.12-e/10*1.06,i=(t/40-0.5)*Math.PI*2,s=0.86*Math.sqrt(Math.max(0.35,1-((n-1.55)/0.75)**2));this.rest.set([Math.sin(i)*s,n,Math.cos(i)*s*0.93],(e*40+t)*3)}this.map=new os(this.half,40,11,Si,ri),this.map.wrapS=Di,this.map.magFilter=this.map.minFilter=un,this.map.needsUpdate=!0}aim(e,t,n){let i=this.q;if(!this.base0)this.q.set(this.rest),this.measure(),this.base0=!0;for(let r=0;r<i.length;r+=3){let o=this.rest,a=o[r],l=o[r+1],c=o[r+2],h=me(1.75,1.1,l);qe.set(a,l,c),qe.y+=Math.max(0,n[a>0?0:1])*0.13*me(0.15,0.8,Math.abs(a))*(1-0.35*h),Bt.copy(qe).applyMatrix4(t),qe.applyMatrix4(e).lerp(Bt,h*0.55),i[r]=qe.x,i[r+1]=qe.y,i[r+2]=qe.z}}share(e){kp.copy(e).invert();let{p:t,rest:n,half:i,cols:s,rows:r}=this,o=kl.toHalfFloat;for(let a=0;a<r;a++)for(let l=0;l<s;l++){let c=a*s+l,h=c*3;qe.set(t[h],t[h+1],t[h+2]).applyMatrix4(kp);let u=qe.x-n[h],d=qe.y-n[h+1],f=qe.z-n[h+2],_=Math.hypot(n[h],n[h+2]),x=(u*n[h]+f*n[h+2])/_,p=Math.max(0,-0.03-x),g=a?c-s:c,v=a<r-1?c+s:c,b=this.lv[g]+(a&&a<r-1?this.lv[c]:0),S=Math.hypot(t[g*3]-t[v*3],t[g*3+1]-t[v*3+1],t[g*3+2]-t[v*3+2]);if(a===6&&(l===17||l===23))this.drift[l===23?0:1].set(u+n[h]/_*p,d,f+n[h+2]/_*p);i[c*4]=o(u+n[h]/_*p),i[c*4+1]=o(d),i[c*4+2]=o(f+n[h+2]/_*p),i[c*4+3]=o(fa((1-S/(a&&a<r-1?b:this.lv[a?g:c]))*3.2,0,1))}this.map.needsUpdate=!0}}var Nt=144,Zn=40,jr=[0,2.7,0],Jr=[0.86,0.9,0.84];function bv(e){let t=lr(e,0.5),n=me(1.3,2.8,Math.abs(e));return[2.2+0.2*n-0.34*t,0.7+0.03*n+0.03*t,0.15+0.075*n-0.055*t,n]}function Vp(e,t,n=1){let i=-0.2+0.3*t,s=me(i-0.035*n,i+0.02*n,e)*me(0.85,0.15,e),r=me(i+0.05*n,i-0.05*n,e)*me(-0.75,-0.15,e);return[s*0.04-r*0.016,s*-0.024+r*0.012]}function Wp(e,t,n){let[i,s,r,o]=bv(e),a=-2.55+t*5.15,l=r*Math.cos(a),c=1.42*r*Math.sin(a),h=o*lr(a+0.55,0.95),u=0.016*Math.sin(e*8+a*1.6)*me(0.5,1.4,Math.abs(e))+0.009*Math.sin(e*17-a*2.2)*me(0.4,1.1,Math.abs(e)),[d,f]=Vp(e,t),_=s+(l+u+d)*0.92+c*0.38+h*0.1,x=i+c*0.92-(l+u)*0.38-h*0.26+f;return n.set(Math.sin(e)*_,x,Math.cos(e)*_*0.96)}var Hp=(e,t,n,i)=>{let s=fa(e.dot(t),-1,1),r=Math.acos(s);if(r<0.001)return i.copy(e);let o=Math.sin(r),a=Math.sin((1-n)*r)/o,l=Math.sin(n*r)/o;return i.set(e.x*a+t.x*l,e.y*a+t.y*l,e.z*a+t.z*l)},ua=wn(),da=wn(),Gp=wn(),$l=wn();function wv(e,t,n,i){$l.set(Math.sin(e)*0.79,1.96+0.05*me(1,2.6,Math.abs(e)),Math.cos(e)*0.77),ua.set(($l.x-jr[0])/Jr[0],($l.y-jr[1])/Jr[1],($l.z-jr[2])/Jr[2]);let s=ua.length();ua.normalize();let r=Math.abs(e),o=1.1;da.set(Math.sin(o)*Math.sin(e),-Math.cos(r)*Math.sin(o),Math.cos(o)),da.y+=Math.max(0,-0.4-da.y)*0.92,da.lerp(mn.set(Math.sin(e)*0.88,-0.47-0.1*lr(e,0.42),Math.cos(e)*0.88),1-me(0.55,1.4,r)).normalize(),Hp(ua,da,0.26+0.74*n,Gp),Hp(ua,Gp,t,i);let a=1-n,l=1+(s-1)*(1-me(0,0.3,t))+0.1*lr(i.y-0.35,0.5)*me(0.2,-0.7,i.z)+0.21*me(-0.15,-0.5,i.y)*me(0.1,0.5,t)+0.02*Math.sin(t*34+1.8*Math.sin(e*2))*lr(t-0.22,0.14)*me(0.6,1.6,r)+a*0.085*Math.sin(t*17+1.5*Math.sin(e*2))*me(0,0.2,t)*me(0.4,1.2,r)+0.02*Math.sin(e*7+t*6)*me(0.3,1,r)*(1-0.6*t)+0.01*Math.sin(e*13-t*9)*me(0.3,1,r),[c]=Vp(e,t,2.6),h=c*0.8*me(0,0.3,t);return i.set(jr[0]+i.x*Jr[0]*(l+h),jr[1]+i.y*Jr[1]*l,jr[2]+i.z*Jr[2]*(l+h))}function vu(e,t,n,i){let s=me(0,0.34,n);if(Wp(e,t,i),s>0)wv(e,t,n,Qr),i.lerp(Qr,s);return i}class bu extends Mu{constructor(e){super(48,12,{max:0.16,fall:0.0004,give:1.12});this.s=0,this.last=-1;let t=Nt*Zn;this.rest=new Float32Array(t*3),this.mid=new Float32Array(t*3),this.hw=new Float32Array(t);let n=this.g=new At,i=[];this.pos=new Float32Array(t*6);let s=new Float32Array(t*6),r=new Float32Array(t*6);for(let a=0;a<Zn;a++)for(let l=0;l<Nt;l++){let c=a*Nt+l,h=a/(Zn-1),u=(l/Nt-0.5)*Math.PI*2;Wp(u,h,qe),r.set([qe.x,qe.y,qe.z],c*3),r.set([qe.x,qe.y,qe.z],(t+c)*3);let d=1-0.42*lr(h-0.885,0.014),f=0.55+0.45*me(0,0.22,h);s.fill(d*f,c*3,c*3+3),s.fill(0.62+0.3*me(0.8,1,h),(t+c)*3,(t+c)*3+3)}let o=(a,l,c,h)=>i.push(a,l,c,l,h,c);for(let a=0;a<Zn-1;a++)for(let l=0;l<Nt;l++){let c=(l+1)%Nt,h=a*Nt+l,u=a*Nt+c;o(h,u,h+Nt,u+Nt),o(t+u,t+h,t+u+Nt,t+h+Nt)}for(let a=0;a<Nt;a++){let l=(a+1)%Nt,c=(Zn-1)*Nt;o(c+a,c+l,t+c+a,t+c+l)}n.setIndex(i),n.setAttribute("position",new mt(this.pos,3)),n.setAttribute("normal",new mt(new Float32Array(t*6),3)),n.setAttribute("color",new mt(s,3)),n.setAttribute("aRest",new mt(r,3)),this.mesh=new nt(n,e),this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0}weight(e,t){return me(0.05,0.75,e)*(0.24+0.76*me(0.15,0.8,t))}place(e,t,n,i,s){let r=this.weight(e,t);return Bt.copy(s).applyMatrix4(i),s.applyMatrix4(n).lerp(Bt,r)}aim(e,t){this.max=0.06+0.1*this.s;let n=this.q;for(let i=0;i<12;i++)for(let s=0;s<48;s++){vu((s/48-0.5)*Math.PI*2,i/11,this.s,qe),this.place(i/11,this.s,e,t,qe);let r=(i*48+s)*3;n[r]=qe.x,n[r+1]=qe.y,n[r+2]=qe.z}this.measure()}rim(e,t,n,i){return vu(e,1,this.s,i),this.place(1,this.s,t,n,i)}draw(e,t,n){let i=Nt*Zn,{rest:s,mid:r,pos:o,p:a,q:l}=this;if(Math.abs(this.s-this.last)>0.0001){this.last=this.s;for(let c=0;c<Zn;c++)for(let h=0;h<Nt;h++){vu((h/Nt-0.5)*Math.PI*2,c/(Zn-1),this.s,qe);let u=(c*Nt+h)*3;s[u]=qe.x,s[u+1]=qe.y,s[u+2]=qe.z}}for(let c=0;c<Zn;c++){let h=c/(Zn-1),u=Math.min(10.999,h*11),d=u|0,f=u-d;for(let _=0;_<Nt;_++){let x=(c*Nt+_)*3;qe.set(s[x],s[x+1],s[x+2]),this.place(h,this.s,e,t,qe);let p=_/3,g=p|0,v=p-g,b=(g+1)%48,S=(d*48+g)*3,E=(d*48+b)*3,M=S+144,m=E+144,y=(1-f)*(1-v),R=(1-f)*v,C=f*(1-v),A=f*v,F=(N)=>(a[S+N]-l[S+N])*y+(a[E+N]-l[E+N])*R+(a[M+N]-l[M+N])*C+(a[m+N]-l[m+N])*A;qe.x+=F(0),qe.y+=F(1),qe.z+=F(2),qe.applyMatrix4(n),r[x]=qe.x,r[x+1]=qe.y,r[x+2]=qe.z}}for(let c=0;c<Zn;c++){let h=c/(Zn-1),u=0.024*(1-0.15*h)+0.012*me(0.88,0.94,h),d=0.01*lr(h-0.885,0.016),f=Math.min(Zn-1,c+1)*Nt,_=Math.max(0,c-1)*Nt;for(let x=0;x<Nt;x++){let p=(c*Nt+x)*3,g=(x+1)%Nt,v=(x+Nt-1)%Nt,b=(c*Nt+g)*3,S=(c*Nt+v)*3,E=(f+x)*3,M=(_+x)*3;qe.set(r[b]-r[S],r[b+1]-r[S+1],r[b+2]-r[S+2]),Bt.set(r[E]-r[M],r[E+1]-r[M+1],r[E+2]-r[M+2]),mn.crossVectors(qe,Bt).normalize();let m=u-d,y=p+i*3;o[p]=r[p]+mn.x*m,o[p+1]=r[p+1]+mn.y*m,o[p+2]=r[p+2]+mn.z*m,o[y]=r[p]-mn.x*u,o[y+1]=r[p+1]-mn.y*u,o[y+2]=r[p+2]-mn.z*u}}this.g.attributes.position.needsUpdate=!0,ar(this.g)}}class wu{constructor(e,t,n,i){this.side=e,this.front=t,this.n=10,this.L=0.047,this.p=[];for(let c=0;c<10;c++)this.p.push({p:wn(),o:wn()});this.fresh=!0,this.curve=new nr(this.p.map((c)=>c.p));let s=this.S=36,r=this.K=8,o=[];this.pos=new Float32Array((s+1)*r*3);for(let c=0;c<s;c++)for(let h=0;h<r;h++){let u=c*r+h,d=c*r+(h+1)%r;o.push(u,u+r,d,d,u+r,d+r)}let a=this.g=new At;a.setIndex(o),a.setAttribute("position",new mt(this.pos,3)),this.group=new Wt;let l=new nt(a,n);this.tip=new nt(new Qo(0.021,0.045,4,12),i);for(let c of[l,this.tip])c.castShadow=c.receiveShadow=!0,c.frustumCulled=!1,this.group.add(c)}depth(e,t){return this.flat(e,t)+(this.bulge?this.bulge(e,t):0)}flat(e,t){let n=fa((e+0.4)/0.05,0,15.999),i=fa((t-1)/0.025,0,47.999),s=n|0,r=i|0,o=n-s,a=i-r,l=this.front;return(l[s][r]*(1-o)+l[s+1][r]*o)*(1-a)+(l[s][r+1]*(1-o)+l[s+1][r+1]*o)*a}step(e,t,n){let i=this.p;qe.set(this.side*0.125,1.955,0),qe.z=this.depth(qe.x,qe.y)+0.03;let s=qe.applyMatrix4(e);if(this.fresh)i.forEach((r,o)=>{r.p.copy(s),r.p.y-=o*this.L,r.o.copy(r.p)}),this.fresh=!1;mn.copy(s).sub(i[0].p).multiplyScalar(0.8),i.forEach((r,o)=>{if(!o)return;r.p.add(mn),r.o.add(mn),Bt.copy(r.p).sub(r.o).multiplyScalar(o>7?0.982:0.974),r.o.copy(r.p),r.p.add(Bt),r.p.y-=9.8*Fs*Fs*1,r.p.x+=n*0.5}),i[0].p.copy(s);for(let r=0;r<7;r++){for(let o=1;o<this.n;o++){Bt.copy(i[o].p).sub(i[o-1].p);let a=Bt.length()||0.000001,l=(a-this.L)/a;if(o===1)i[o].p.addScaledVector(Bt,-l);else{let c=o===9?0.25:0.5;i[o].p.addScaledVector(Bt,-l*c),i[o-1].p.addScaledVector(Bt,l*(1-c))}}for(let o=1;o<this.n;o++){qe.copy(i[o].p).applyMatrix4(t);let a=this.depth(qe.x,qe.y)+0.024;if(qe.z<a)qe.z=a,i[o].p.copy(qe.applyMatrix4(e)),i[o].o.lerp(i[o].p,0.22)}i[0].p.copy(s.set(this.side*0.125,1.955,this.depth(this.side*0.125,1.955)+0.03).applyMatrix4(e))}}draw(e){let{S:t,K:n,pos:i,curve:s}=this;qe.set(0,0,1);for(let a=0;a<=t;a++){s.getPoint(a/t,Bt),s.getTangent(a/t,mn),Qr.set(0,0,1).cross(mn).normalize();let l=wn().crossVectors(mn,Qr);for(let c=0;c<n;c++){let h=c/n*6.2832,u=0.0165*(1+0.08*Math.sin(a*2.2+h*2));qe.copy(Bt).addScaledVector(Qr,Math.cos(h)*u).addScaledVector(l,Math.sin(h)*u).applyMatrix4(e),i.set([qe.x,qe.y,qe.z],(a*n+c)*3)}}this.g.attributes.position.needsUpdate=!0,ar(this.g);let r=this.p[9].p,o=this.p[8].p;this.tip.quaternion.setFromUnitVectors(Qr.set(0,-1,0),qe.copy(r).sub(o).transformDirection(e).normalize()),this.tip.position.copy(r).applyMatrix4(e).addScaledVector(qe,0.025)}}class Tu{constructor(e,t,n,i=1){this.limp=i,this.bones=e,this.k=n,this.rest=t.map((s)=>wn().fromArray(s)),this.len=this.rest.slice(1).map((s,r)=>s.distanceTo(this.rest[r])),this.p=this.rest.map(()=>({p:wn(),o:wn()})),this.q=this.rest.map(wn),this.phase=t[3][0]*9,this.fresh=!0}measure(){for(let e=0;e<3;e++)this.len[e]=this.rest[e].distanceTo(this.rest[e+1])}step(e,t,n){this.rest.forEach((r,o)=>this.q[o].copy(r).applyMatrix4(e));let i=this.p,s=this.q;if(this.fresh)i.forEach((r,o)=>{r.p.copy(s[o]),r.o.copy(s[o])}),this.fresh=!1;mn.copy(s[0]).sub(i[0].p).multiplyScalar(0.62);for(let r=1;r<4;r++)i[r].p.add(mn),i[r].o.add(mn);i[0].p.copy(s[0]);for(let r=1;r<4;r++){let o=i[r];if(Bt.copy(o.p).sub(o.o).multiplyScalar(0.955),o.o.copy(o.p),o.p.add(Bt),qe.copy(s[r]).sub(s[r-1]).normalize().lerp(Bt.copy(s[r-1]).sub(r>1?s[r-2]:s[0]).normalize(),0),r>1)Bt.copy(i[r-1].p).sub(i[r-2].p).normalize(),mn.copy(s[r-1]).sub(s[r-2]).normalize(),ha.setFromUnitVectors(mn,Bt),qe.applyQuaternion(ha);qe.multiplyScalar(this.len[r-1]).add(i[r-1].p),o.p.addScaledVector(qe.sub(o.p),this.k[r-1]);let a=n*r*0.00006;o.p.x+=Math.sin(t*2.3+this.phase+r*0.8)*a,o.p.y+=Math.sin(t*1.7+this.phase*1.3)*a,Bt.copy(o.p).sub(s[r]);let l=[0,0.07,0.17,0.3][r]*this.limp;if(Bt.length()>l)Bt.setLength(l),o.p.copy(s[r]).add(Bt),o.o.lerp(o.p,0.3);Bt.copy(o.p).sub(i[r-1].p),o.p.copy(i[r-1].p).addScaledVector(Bt,this.len[r-1]/(Bt.length()||0.000001))}}draw(e){e.getWorldQuaternion(ha);let t=Sv.copy(ha),n=Mv.copy(ha),i=this.p;for(let s=0;s<3;s++){qe.copy(this.rest[s+1]).sub(this.rest[s]).normalize().applyQuaternion(t),Bt.copy(i[s+1].p).sub(i[s].p).normalize();let r=new wt().setFromUnitVectors(qe,Bt).multiply(t);this.bones[s].quaternion.copy(n.invert()).multiply(r),n.copy(r)}}}var Xp=0.205,Tv=1.45,pa=30,ki=11,Yl=It.clamp,cr=It.lerp,eo=`uniform vec3 uFace[2]; uniform float uPuff, uJaw;
  float mouth(vec3 p) { vec3 q = (p - vec3(0., 2.425, .62)) / vec3(.128, .105, .20); return smoothstep(1.12, .92, length(q)) * smoothstep(.02, .14, uJaw); }   // 1 inside the open beak
  vec3 act(vec3 p) { vec3 f = mix(uFace[1], uFace[0], smoothstep(-.07, .07, p.x)); float ax = abs(p.x), front = smoothstep(.15, .42, p.z);
    float g = smoothstep(.26, .02, abs(p.y - 2.88)) * front * smoothstep(.64, .44, ax); vec3 q = (vec3(ax, p.y, p.z) - vec3(.33, 2.39, .54)) / vec3(.22, .17, .28); float c = exp(-dot(q, q));
    vec3 h = (p - vec3(0., 2.36, .64)) / vec3(.17, .13, .22); p += vec3(0., -.13, -.05) * exp(-dot(h, h)) * uJaw;   // the chin gives way to the beak
    p.y += g * (f.x * .065 + f.y * (ax - .24) * .26); return p + vec3(sign(p.x) * .25, .75, .6) * c * f.z * .075; }`,$p=()=>({uFace:{value:[new I,new I]},uPuff:{value:0},uJaw:{value:0}}),qp={up:0.17,low:-0.52,tilt:0,raise:0,slant:0,cheek:0,jaw:0,smile:0,pupil:1,puff:0,crest:0},Zl={cool:{},neutral:{up:0.32,low:-0.54,raise:0.08},proud:{up:0.37,low:-0.14,raise:0.24,slant:0.44,cheek:0.85,smile:1,jaw:0.18,pupil:0.95,crest:0.83,look:[0.12,0.19]},oops:{L:{up:0.08,low:-0.19},R:{up:0.78,low:-0.63},raise:0.54,slant:-0.65,jaw:0.25,smile:-0.61,crest:-0.38,look:[-0.31,-0.16]},wry:{L:{up:0.69,raise:1.12},R:{up:0.22,raise:-0.11},low:-0.38,cheek:0.38,smile:0.53,jaw:0.05,look:[0.25,0.08]},grin:{up:0.58,low:-0.3,raise:0.45,cheek:0.8,smile:1,jaw:0.34,pupil:1.1,crest:0.2},happy:{up:0.66,low:-0.22,raise:0.6,cheek:1,smile:1,jaw:0.48,pupil:1.15,crest:0.4},laugh:{up:0.4,low:0.4,raise:0.6,cheek:1.1,smile:1,jaw:0.5,crest:0.3},wow:{up:1.02,low:-0.95,raise:1.25,pupil:0.62,jaw:0.55,smile:-0.3,puff:0.7,crest:1},think:{L:{up:0.12,raise:-0.25,slant:0.35},R:{up:0.58,raise:1.2,slant:-0.2},smile:-0.3,look:[-0.42,0.34]},sad:{up:0.26,low:-0.46,tilt:-0.34,raise:0.45,slant:-1.1,smile:-1,pupil:1.18,crest:-1,look:[0.06,-0.34]},angry:{up:0.2,low:-0.3,tilt:0.4,raise:-0.35,slant:1.15,smile:-0.8,pupil:0.78,puff:0.9,crest:0.8,jaw:0.05},wink:{L:{up:0.6,raise:0.8},R:{up:0.32,low:0.32,cheek:1.2,raise:-0.1},cheek:0.6,smile:1,jaw:0.36,pupil:1.1,crest:0.2},sleepy:{up:-0.2,low:-0.46,raise:-0.1,crest:-0.7,look:[0,-0.2]}},Ev=["up","low","tilt","raise","slant","cheek"],Av=["jaw","smile","pupil","puff","crest"];function Rv(e){let t=new Ot({color:"#fff",roughness:0.1,clearcoat:1,clearcoatRoughness:0.03,envMapIntensity:1.1});return t.onBeforeCompile=(n)=>{Object.assign(n.uniforms,e),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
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
totalEmissiveRadiance += vec3(eGlint) * .95 + diffuseColor.rgb * .16;`)},t.customProgramCacheKey=()=>"eyeball",t}class Eu{constructor(e){this.side=e,this.group=new Wt,this.group.position.set(0.245*e,2.66,0.47),this.group.quaternion.setFromUnitVectors(new I(0,0,1),new I(0.05*e,-0.03,1).normalize()),this.u={uLook:{value:new I(0,0,1)},uPupil:{value:1}};let t=new nt(new ls(Xp,64,48),Rv(this.u));t.receiveShadow=!0,this.group.add(t);let n=new Ot({vertexColors:!0,roughness:0.72,sheen:0.5,sheenRoughness:0.5,sheenColor:"#5cc4ff",side:xt});this.lids=[1,-1].map((i)=>{let s=new At,r=[],o=[],a=new Me,l=pa+1;for(let h=0;h<=ki;h++)for(let u=0;u<=pa;u++){let d=Math.min(1,h/(ki-2));if(a.set("#0b62ae").lerp(new Me(i>0?"#1f97e2":"#1a88d2"),me(0.1,0.8,d)),h>=ki-3)a.set("#03152e");a.toArray(o,(h*l+u)*3)}for(let h=0;h<ki;h++)for(let u=0;u<pa;u++){let d=h*l+u,f=d+l;i>0?r.push(d,f,d+1,d+1,f,f+1):r.push(d,d+1,f,d+1,f+1,f)}s.setAttribute("position",new mt(new Float32Array(l*(ki+1)*3),3).setUsage(Vo)),s.setAttribute("color",new ot(o,3)),s.setIndex(r);let c=new nt(s,n);return c.frustumCulled=!1,c.castShadow=c.receiveShadow=!0,this.group.add(c),{top:i,g:s}})}shape(e,t,n,i){let s=cr(t,e,0.22);e=cr(e,s,i),t=cr(t,s,i);let r=cr(1.9,3.2,me(0,0.3,e-t));for(let{top:o,g:a}of this.lids){let l=a.attributes.position.array,c=0;for(let h=0;h<=ki;h++)for(let u=0;u<=pa;u++){let d=u/pa*2-1,f=d*Tv,_=1-Math.abs(d)**r,x=n*d*this.side,p=cr(-0.06,e+x,_),g=Math.min(p,cr(-0.06,t+x*0.25,_)),v=o>0?Math.max(p,g):g,b=o*1.5,S=Math.min(1,h/(ki-2)),E=cr(b,v+o*(S===1?0:0.035),1-(1-S)**1.5)+(h===ki?o*0.02:0),M=Xp+(h===ki?0.001:h===ki-1?0.022:0.021+0.005*Math.sin(S*3.1)),m=Math.cos(E);l[c++]=Math.sin(f)*m*M,l[c++]=Math.sin(E)*M,l[c++]=Math.cos(f)*m*M}a.attributes.position.needsUpdate=!0,ar(a)}}}class Au{constructor(e,t){this.u=e,this.jaw=t.jaw,this.eyes=[new Eu(1),new Eu(-1)],this.group=new Wt,this.group.matrixAutoUpdate=!1,this.eyes.forEach((i)=>this.group.add(i.group)),this.beak={uSmile:{value:0}},this.now={},this.vel={};let n=this.target("cool");for(let i in n)this.now[i]=n[i],this.vel[i]=0;this.gaze=new Te,this.aim=new Te,this.turned=new Te,this.next=1,this.blinkAt=2,this.shut=0,this.tufts=[1,-1].flatMap((i)=>[0,1,2,3,4,5].map((s)=>({s:i,i:s,pts:[0,1,2,3].map(()=>new I),nrm:new I,wide:0.052-0.003*s,blunt:0.35,seed:s/7+(i>0?0.1:0.4),lean:i,base:"#04508f",tip:"#0f86d6"}))),this.brows=new ma(this.tufts)}target(e,t){let n={...Zl[e],...t},i={};for(let[s,r]of["L","R"].entries())for(let o of Ev)i[o+s]=n[r]?.[o]??n[o]??qp[o];for(let s of Av)i[s]=n[s]??qp[s];return i}step(e,t,n,i,s,r){let o=this.target(n,i),a=Math.max(1,Math.ceil(t/0.008)),l=t/a;for(let _ in o){let x=/^(up|low|tilt)/.test(_),p=x?420:210,g=x?30:19;for(let v=0;v<a;v++)this.vel[_]+=((o[_]-this.now[_])*p-this.vel[_]*g)*l,this.now[_]+=this.vel[_]*l}let c=Zl[n].look;if(e>this.next){let _=Math.random();this.next=e+0.7+Math.random()*2.2;let x=c?c[0]+(Math.random()-0.5)*0.16:_<0.5?NaN:(Math.random()-0.5)*1,p=c?c[1]+(Math.random()-0.5)*0.12:(Math.random()-0.55)*0.4;if(this.roam=[x,p],Math.random()<0.3)this.blinkAt=Math.min(this.blinkAt,e)}let h=this.roam??[NaN,0],u=c?h:s.close?s.at:Number.isNaN(h[0])?s.you:h;this.aim.set(Yl(u[0],-0.75,0.75),Yl(u[1],-0.45,0.45)),this.turned.lerp(this.aim,1-Math.exp(-t*4.5));let d=1-Math.exp(-t*38);if(this.gaze.x+=(Yl(this.aim.x-r.x,-0.52,0.52)-this.gaze.x)*d,this.gaze.y+=(Yl(this.aim.y-r.y,-0.38,0.38)-this.gaze.y)*d,e>this.blinkAt+0.24)this.blinkAt=e+(n==="wow"?3:Math.random()<0.18?0.1:1.8+Math.random()*3.2);let f=e-this.blinkAt;this.shut=f<0?0:me(0,0.07,f)*me(0.22,0.1,f)}draw(e,t,n){let i=this.now,s=this.gaze.x,r=this.gaze.y;this.group.matrix.copy(t).multiply(e),this.group.matrixWorldNeedsUpdate=!0,this.eyes.forEach((o,a)=>{let l=s-0.025*o.side;o.u.uLook.value.set(Math.sin(l)*Math.cos(r),Math.sin(r),Math.cos(l)*Math.cos(r)),o.u.uPupil.value=i.pupil;let c=r*0.35;o.shape(i["up"+a]+c,Math.min(i["low"+a]+c*0.5,i["up"+a]+c),i["tilt"+a],this.shut),this.u.uFace.value[a].set(i["raise"+a],i["slant"+a],i["cheek"+a])}),this.u.uPuff.value=i.puff,this.u.uJaw.value=Math.max(0,i.jaw);{let o=Math.max(0,i.jaw);this.jaw.scale.set(1+0.75*o,1+0.22*o,1+0.22*o)}this.beak.uSmile.value=i.smile,this.jaw.quaternion.setFromAxisAngle(Cv,Math.max(0,i.jaw));for(let o of this.tufts){let a=o.s>0?0:1,l=o.i/5,c=i["raise"+a]*0.06+i["slant"+a]*(l-0.42)*0.115,h=0.085+0.245*l,u=2.985+0.03*Math.sin(l*2.6)+c,d=0.75-1.05*l+i["slant"+a]*0.34,f=0.165-0.035*l;for(let _=0;_<4;_++){let x=_/3,p=h+f*x,g=u+d*f*x-0.02*x*x,v=0.62*Math.sqrt(Math.max(0.05,1-(p/0.65)**2-((g-2.7)/0.74)**2))+0.062+0.012*x+0.004*(5-o.i);o.pts[_].set(p*o.s,g,v).applyMatrix4(e)}o.nrm.set(o.s*h*0.9,0.45,1).normalize().transformDirection(e)}this.brows.draw(t)}}var Cv=new I(1,0,0);var Ru=5,Yp=["spine","head","haL","haR",...["L","R"].flatMap((e)=>[0,1,2,3].flatMap((t)=>[`f${e}${t}a`,`f${e}${t}b`]))];function Cu(e,t){let n=e.byteLength/24,i=new DataView(e),s=new Int16Array(n*4),r=new Int16Array(n*4),o=new Int8Array(n*4),a=new Uint8Array(n*4),l=new Uint8Array(n*4);for(let h=0,u=0;h<n;h++,u+=24)for(let d=0;d<3;d++)if(s[h*4+d]=i.getInt16(u+d*2,!0),r[h*4+d]=i.getInt16(u+8+d*2,!0),o[h*4+d]=i.getInt8(u+16+d),a[h*4+d]=i.getUint8(u+20+d),!d)l.set([i.getUint8(u+6),i.getUint8(u+7),i.getUint8(u+15),i.getUint8(u+14)],h*4);let c=(h,u,d)=>t.setAttribute(h,new Mn(u,4,d));return c("aP",s,!0),c("aV",r,!0),c("aN",o,!0),c("aC",a,!0),c("aM",l,!1),t.instanceCount=n,n}async function Zp(e,t){let n=new li,i=[],s=[];for(let f=0;f<Ru;f++)for(let _ of[-1,1])i.push(_,f/(Ru-1),0);for(let f=0;f<Ru-1;f++){let _=f*2;s.push(_,_+1,_+2,_+1,_+3,_+2)}n.setAttribute("position",new ot(i,3)),n.setAttribute("normal",new ot(i.map((f,_)=>_%3===2?1:0),3)),n.setIndex(s);let r=Cu(await ca(e),n),o={uB:{value:Yp.map(()=>new Ee)},uCam:{value:new I},uLin:{value:new I},uAng:{value:new I},uPivot:{value:new I(0,2.1,0)},uTime:{value:0},uTouch:{value:new bt(0,-9,0,0)},uDrag:{value:new I},uHood:{value:0},uTuck:{value:new Te},uWide:{value:0.0044},uKey:{value:new I(0,0,1)},...$p()},a=new dn({roughness:0.75,side:xt,envMapIntensity:0.8});a.onBeforeCompile=(f)=>{Object.assign(f.uniforms,o),f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
      attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uCam, uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uWide, uHood; uniform vec2 uTuck;
      varying vec3 vCol, vTan; varying float vT; ${eo}`).replace("#include <beginnormal_vertex>",`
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
      reflectedLight.directDiffuse += (vCol + .05) * (shine * .40 + edge * .30) * vT;`)};let l=new nt(n,a);l.frustumCulled=!1,l.receiveShadow=!0;let c=t.skeleton,h=Yp.map((f)=>c.bones.findIndex((_)=>_.name===f)),u=new Ee,d=new I;return l.sync=(f,_)=>{u.copy(l.matrixWorld).invert(),h.forEach((x,p)=>o.uB.value[p].multiplyMatrices(c.bones[x].matrixWorld,c.boneInverses[x]).premultiply(u)),o.uCam.value.copy(f.position).applyMatrix4(u),o.uTime.value=_},Object.assign(l,{u:o,strands:r})}var to=(e,t)=>{let n=new li,i=[],s=[];for(let r=0;r<=t;r++)for(let o=0;o<=e;o++)i.push(o/e*2-1,1-(1-r/t)**1.7,0);for(let r=0;r<t;r++)for(let o=0;o<e;o++){let a=r*(e+1)+o,l=a+e+1;s.push(a,a+1,l,a+1,l+1,l)}return n.setAttribute("position",new ot(i,3)),n.setAttribute("normal",new ot(i.map((r,o)=>o%3===2?1:0),3)),n.setIndex(s),n},Iv="float outline(float t, float blunt) { float k = max(0., (t - blunt) / (1. - blunt)); return mix(.10, 1., smoothstep(0., .34, t)) * sqrt(max(0., 1. - k * k)); }",Pv=`varying vec3 vCol; varying vec3 vF; varying float vSeed; uniform float uBarbs, uFray;
  float h1(float n) { return fract(sin(n * 91.17) * 4375.85); }`,Lv=`float ax = abs(vF.x), line = vF.y * vF.z - ax * uBarbs, cell = floor(line * .33 + vSeed * 37.), f = fract(line * .33 + vSeed * 37.);
  float soft = clamp(1. - fwidth(line) * .9, 0., 1.), barb = sin(line * 6.2832) * soft;
  float fray = .05 + uFray * (.13 * h1(cell + sign(vF.x) * 17. + vSeed * 53.) + .10 * smoothstep(.65, 1., vF.y)), notch = uFray * uFray * step(.86, h1(cell * 1.7 + sign(vF.x) * 5. + vSeed)) * smoothstep(.5, .0, abs(f - .5)) * .34;
  float rim = 1. - fray - notch, wide = fwidth(vF.x) + .015, quill = smoothstep(.055 + wide, .02, ax) * smoothstep(1., .75, vF.y);
  diffuseColor.a = smoothstep(rim + wide, rim - wide, ax); if (diffuseColor.a < .08) discard;
  diffuseColor.rgb = vCol * (1. + .11 * barb) * (1. - .22 * smoothstep(.45, 1., ax / max(rim, .2))) * mix(1., 1.35, quill * .6 * uFray);`;function ga(e,t,n,i){return e.customProgramCacheKey=()=>e.type+n.length,e.onBeforeCompile=(s)=>{if(Object.assign(s.uniforms,t),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
${Iv}
${i}
varying vec3 vCol; varying vec3 vF; varying float vSeed;`).replace("#include <begin_vertex>","vec3 transformed = c;"),s.vertexShader=s.vertexShader.includes("#include <beginnormal_vertex>")&&!e.isMeshDepthMaterial?s.vertexShader.replace("#include <beginnormal_vertex>",n):s.vertexShader.replace("vec3 transformed = c;",n+`
vec3 transformed = c;`).replace("#include <beginnormal_vertex>",""),e.isMeshDepthMaterial)return;s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
`+Pv).replace("#include <color_fragment>",Lv).replace("#include <normal_fragment_begin>","float faceDirection = gl_FrontFacing ? 1. : -1.; vec3 normal = normalize(vNormal) * faceDirection; vec3 nonPerturbedNormal = normal;").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.); reflectedLight.directDiffuse += vCol * edge * .16 * vF.y;`)},e}var Kl=(e)=>new dn({roughness:0.62,side:xt,envMapIntensity:0.85,alphaToCoverage:!0,blending:ol,blendSrc:Or,blendDst:al,blendSrcAlpha:Or,blendDstAlpha:Or,...e});async function Kp(e,t,n){let i=n?to(2,5):to(4,8);Cu(await ca(e),i);let s={...t,uBarbs:{value:2.6},uFray:{value:0.45}},r=new nt(i,ga(Kl({roughness:0.9,envMapIntensity:0.7}),s,`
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
    vec3 objectNormal = normalize(up + side * X * .30 + tan_ * (.40 * t - .05));`,`attribute vec4 aP, aV, aN, aC, aM; uniform mat4 uB[20]; uniform vec3 uLin, uAng, uPivot, uDrag; uniform vec4 uTouch; uniform float uTime, uHood; uniform vec2 uTuck; ${eo}`));return r.frustumCulled=!1,r.receiveShadow=!0,r}class ma{constructor(e){this.list=e;let t=e.length,n=to(8,22),i=(l,c)=>{let h=new Mn(new Float32Array(t*c),c);return h.setUsage(Vo),n.setAttribute(l,h),h};this.a=[0,1,2,3].map((l)=>i("q"+l,3)),this.n=i("qn",3),this.s=i("qs",4),this.c0=i("qa",3),this.c1=i("qb",3),n.instanceCount=t;let s=new Me;e.forEach((l,c)=>{s.set(l.base).toArray(this.c0.array,c*3),s.set(l.tip).toArray(this.c1.array,c*3)});let r=`float t = position.y, X = position.x, k = 1. - t; vec3 m1 = (q1 * 18. - q0 * 5. - q2 * 9. + q3 * 2.) / 6., m2 = (q2 * 18. - q3 * 5. - q1 * 9. + q0 * 2.) / 6.;   // a curve through all four points
      vec3 c = q0 * k * k * k + m1 * 3. * k * k * t + m2 * 3. * k * t * t + q3 * t * t * t, tan_ = normalize((m1 - q0) * k * k + (m2 - m1) * 2. * k * t + (q3 - m2) * t * t + 1e-6);
      vec3 side = normalize(cross(tan_, qn) + 1e-6), up = cross(side, tan_); float W = qs.x * outline(t, qs.y) * (X * qs.w > 0. ? 1.14 : .80); c += side * X * W - up * X * X * W * .30;
      vCol = mix(qa, qb, smoothstep(.05, .95, t)) * mix(.42, 1.06, smoothstep(0., .38, t)); vF = vec3(X, t, qs.x > .085 ? 46. : 30.); vSeed = qs.z; vec3 objectNormal = normalize(up + side * X * .5);`,o="attribute vec3 q0, q1, q2, q3, qn, qa, qb; attribute vec4 qs;",a={uBarbs:{value:4.5},uFray:{value:0.8}};this.mesh=new nt(n,ga(Kl({roughness:0.55}),a,r,o)),this.mesh.customDepthMaterial=ga(new rr({depthPacking:Go,side:xt}),a,r,o),this.mesh.frustumCulled=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0}draw(e){let t=new I;this.list.forEach((n,i)=>{n.pts.forEach((s,r)=>t.copy(s).applyMatrix4(e).toArray(this.a[r].array,i*3)),t.copy(n.nrm).transformDirection(e).toArray(this.n.array,i*3),this.s.array.set([n.wide*(n.grow??1),n.blunt,n.seed,n.lean],i*4)});for(let n of[...this.a,this.n,this.s])n.needsUpdate=!0}}var Dv=new Float64Array(1),Hw=new Int32Array(Dv.buffer);function Iu(e,t){if(t===Dh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),e;if(t===kr||t===Ho){let n=e.getIndex();if(n===null){let r=[],o=e.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);e.setIndex(r),n=e.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),e}let i=n.count-2,s=[];if(t===kr)for(let r=1;r<=i;r++)s.push(n.getX(0)),s.push(n.getX(r)),s.push(n.getX(r+1));else for(let r=0;r<i;r++)if(r%2===0)s.push(n.getX(r)),s.push(n.getX(r+1)),s.push(n.getX(r+2));else s.push(n.getX(r+2)),s.push(n.getX(r+1)),s.push(n.getX(r));if(s.length/3!==i)console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");return e.setIndex(s),e.clearGroups(),e}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),e}function jp(e){let t=new Map,n=new Map,i=e.clone();return Jp(e,i,function(s,r){t.set(r,s),n.set(s,r)}),i.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=t.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return n.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function Jp(e,t,n){n(e,t);for(let i=0;i<e.children.length;i++)Jp(e.children[i],t.children[i],n)}class ur extends hs{constructor(e){super(e);this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new om(t)}),this.register(function(t){return new am(t)}),this.register(function(t){return new lm(t)}),this.register(function(t){return new _m(t)}),this.register(function(t){return new xm(t)}),this.register(function(t){return new ym(t)}),this.register(function(t){return new hm(t)}),this.register(function(t){return new um(t)}),this.register(function(t){return new dm(t)}),this.register(function(t){return new fm(t)}),this.register(function(t){return new rm(t)}),this.register(function(t){return new pm(t)}),this.register(function(t){return new cm(t)}),this.register(function(t){return new gm(t)}),this.register(function(t){return new mm(t)}),this.register(function(t){return new im(t)}),this.register(function(t){return new Nu(t,gt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Nu(t,gt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new vm(t)})}load(e,t,n,i){let s=this,r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){let l=Us.extractUrlBase(e);r=Us.resolveURL(l,this.path)}else r=Us.extractUrlBase(e);this.manager.itemStart(e);let o=function(l){if(i)i(l);else console.error(l);s.manager.itemError(e),s.manager.itemEnd(e)},a=new na(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setPath(this.path),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(e,function(l){try{s.parse(l,r,function(c){t(c),s.manager.itemEnd(e)},o)}catch(c){o(c)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){if(this.pluginCallbacks.indexOf(e)===-1)this.pluginCallbacks.push(e);return this}unregister(e){if(this.pluginCallbacks.indexOf(e)!==-1)this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1);return this}parse(e,t,n,i){let s,r={},o={},a=new TextDecoder;if(typeof e==="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(a.decode(new Uint8Array(e,0,4))===Mm){try{r[gt.KHR_BINARY_GLTF]=new Sm(e)}catch(h){if(i)i(h);return}s=JSON.parse(r[gt.KHR_BINARY_GLTF].content)}else s=JSON.parse(a.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){if(i)i(Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Am(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let c=0;c<this.pluginCallbacks.length;c++){let h=this.pluginCallbacks[c](l);if(!h.name)console.error("THREE.GLTFLoader: Invalid plugin found: missing name");o[h.name]=h,r[h.name]=!0}if(s.extensionsUsed)for(let c=0;c<s.extensionsUsed.length;++c){let h=s.extensionsUsed[c],u=s.extensionsRequired||[];switch(h){case gt.KHR_MATERIALS_UNLIT:r[h]=new sm;break;case gt.KHR_DRACO_MESH_COMPRESSION:r[h]=new bm(s,this.dracoLoader);break;case gt.KHR_TEXTURE_TRANSFORM:r[h]=new wm;break;case gt.KHR_MESH_QUANTIZATION:r[h]=new Tm;break;default:if(u.indexOf(h)>=0&&o[h]===void 0)console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}l.setExtensions(r),l.setPlugins(o),l.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}}function Nv(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function Kt(e,t,n){let i=e.json.materials[t];if(i.extensions&&i.extensions[n])return i.extensions[n];return null}var gt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class im{constructor(e){this.parser=e,this.name=gt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let s=t[n];if(s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0)e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let s=t.json,a=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e],l,c=new Me(16777215);if(a.color!==void 0)c.setRGB(a.color[0],a.color[1],a.color[2],Vn);let h=a.range!==void 0?a.range:0;switch(a.type){case"directional":l=new Ns(c),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new qr(c),l.distance=h;break;case"spot":l=new Fl(c),l.distance=h,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle!==void 0?a.spot.innerConeAngle:0,a.spot.outerConeAngle=a.spot.outerConeAngle!==void 0?a.spot.outerConeAngle:Math.PI/4,l.angle=a.spot.outerConeAngle,l.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw Error("THREE.GLTFLoader: Unexpected light type: "+a.type)}if(l.position.set(0,0,0),Hi(l,a),a.intensity!==void 0)l.intensity=a.intensity;return l.name=t.createUniqueName(a.name||"light_"+e),i=Promise.resolve(l),t.cache.add(n,i),i}getDependency(e,t){if(e!=="light")return;return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;if(o===void 0)return null;return this._loadLight(o).then(function(a){return n._getNodeRef(t.cache,o,a)})}}class sm{constructor(){this.name=gt.KHR_MATERIALS_UNLIT}getMaterialType(){return Xn}extendParams(e,t,n){let i=[];e.color=new Me(1,1,1),e.opacity=1;let s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){let r=s.baseColorFactor;e.color.setRGB(r[0],r[1],r[2],Vn),e.opacity=r[3]}if(s.baseColorTexture!==void 0)i.push(n.assignTexture(e,"map",s.baseColorTexture,Es))}return Promise.all(i)}}class rm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();if(n.emissiveStrength!==void 0)t.emissiveIntensity=n.emissiveStrength;return Promise.resolve()}}class om{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0)t.clearcoat=n.clearcoatFactor;if(n.clearcoatTexture!==void 0)i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture));if(n.clearcoatRoughnessFactor!==void 0)t.clearcoatRoughness=n.clearcoatRoughnessFactor;if(n.clearcoatRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture));if(n.clearcoatNormalTexture!==void 0){if(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0){let s=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Te(s,s)}}return Promise.all(i)}}class am{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture));return Promise.all(i)}}class lm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();return t.dispersion=n.dispersion!==void 0?n.dispersion:0,Promise.resolve()}}class cm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.iridescenceFactor!==void 0)t.iridescence=n.iridescenceFactor;if(n.iridescenceTexture!==void 0)i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture));if(n.iridescenceIor!==void 0)t.iridescenceIOR=n.iridescenceIor;if(n.iridescenceThicknessMinimum!==void 0)t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum;if(n.iridescenceThicknessMaximum!==void 0)t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum;if(n.iridescenceThicknessTexture!==void 0)i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture));return Promise.all(i)}}class hm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_SHEEN}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new Me(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let s=n.sheenColorFactor;t.sheenColor.setRGB(s[0],s[1],s[2],Vn)}if(n.sheenRoughnessFactor!==void 0)t.sheenRoughness=n.sheenRoughnessFactor;if(n.sheenColorTexture!==void 0)i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Es));if(n.sheenRoughnessTexture!==void 0)i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture));return Promise.all(i)}}class um{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.transmissionFactor!==void 0)t.transmission=n.transmissionFactor;if(n.transmissionTexture!==void 0)i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture));return Promise.all(i)}}class dm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_VOLUME}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0)i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture));t.attenuationDistance=n.attenuationDistance||1/0;let s=n.attenuationColor||[1,1,1];return t.attenuationColor=new Me().setRGB(s[0],s[1],s[2],Vn),Promise.all(i)}}class fm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_IOR}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();if(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0)t.ior=1000;return Promise.resolve()}}class pm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0)i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let s=n.specularColorFactor||[1,1,1];if(t.specularColor=new Me().setRGB(s[0],s[1],s[2],Vn),n.specularColorTexture!==void 0)i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Es));return Promise.all(i)}}class mm{constructor(e){this.parser=e,this.name=gt.EXT_MATERIALS_BUMP}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0)i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture));return Promise.all(i)}}class gm{constructor(e){this.parser=e,this.name=gt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Kt(this.parser,e,this.name)!==null?Ot:null}extendMaterialParams(e,t){let n=Kt(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.anisotropyStrength!==void 0)t.anisotropy=n.anisotropyStrength;if(n.anisotropyRotation!==void 0)t.anisotropyRotation=n.anisotropyRotation;if(n.anisotropyTexture!==void 0)i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture));return Promise.all(i)}}class _m{constructor(e){this.parser=e,this.name=gt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let s=i.extensions[this.name],r=t.options.ktx2Loader;if(!r)if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");else return null;return t.loadTextureImage(e,s.source,r)}}class xm{constructor(e){this.parser=e,this.name=gt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],a=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);if(l!==null)a=l}return n.loadTextureImage(e,r.source,a)}}class ym{constructor(e){this.parser=e,this.name=gt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;let r=s.extensions[t],o=i.images[r.source],a=n.textureLoader;if(o.uri){let l=n.options.manager.getHandler(o.uri);if(l!==null)a=l}return n.loadTextureImage(e,r.source,a)}}class Nu{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported)if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");else return null;return s.then(function(o){let a=i.byteOffset||0,l=i.byteLength||0,c=i.count,h=i.byteStride,u=new Uint8Array(o,a,l);if(r.decodeGltfBufferAsync)return r.decodeGltfBufferAsync(c,h,u,i.mode,i.filter).then(function(d){return d.buffer});else return r.ready.then(function(){let d=new ArrayBuffer(c*h);return r.decodeGltfBuffer(new Uint8Array(d),c,h,u,i.mode,i.filter),d})})}else return null}}class vm{constructor(e){this.name=gt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let l of i.primitives)if(l.mode!==ci.TRIANGLES&&l.mode!==ci.TRIANGLE_STRIP&&l.mode!==ci.TRIANGLE_FAN&&l.mode!==void 0)return null;let r=n.extensions[this.name].attributes,o=[],a={};for(let l in r)o.push(this.parser.getDependency("accessor",r[l]).then((c)=>(a[l]=c,a[l])));if(o.length<1)return null;return o.push(this.parser.createNodeMesh(e)),Promise.all(o).then((l)=>{let c=l.pop(),h=c.isGroup?c.children:[c],u=l[0].count,d=[];for(let f of h){let _=new Ee,x=new I,p=new wt,g=new I(1,1,1),v=new Rs(f.geometry,f.material,u);for(let S=0;S<u;S++){if(a.TRANSLATION)x.fromBufferAttribute(a.TRANSLATION,S);if(a.ROTATION)p.fromBufferAttribute(a.ROTATION,S);if(a.SCALE)g.fromBufferAttribute(a.SCALE,S);v.setMatrixAt(S,_.compose(x,p,g))}let b=null;for(let S in a)if(S==="_COLOR_0"){let E=a[S];v.instanceColor=new Mn(E.array,E.itemSize,E.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(b===null){let M=v.geometry;b=new At,b.name=M.name;for(let m in M.attributes)b.setAttribute(m,M.attributes[m]);for(let m in M.morphAttributes)b.morphAttributes[m]=M.morphAttributes[m];if(M.index!==null)b.setIndex(M.index);b.morphTargetsRelative=M.morphTargetsRelative;for(let m of M.groups)b.addGroup(m.start,m.count,m.materialIndex);if(M.boundingBox!==null)b.boundingBox=M.boundingBox.clone();if(M.boundingSphere!==null)b.boundingSphere=M.boundingSphere.clone();b.drawRange.start=M.drawRange.start,b.drawRange.count=M.drawRange.count,b.userData=Object.assign({},M.userData),v.geometry=b}let E=a[S];b.setAttribute(S,new Mn(E.array,E.itemSize,E.normalized))}Xt.prototype.copy.call(v,f),this.parser.assignFinalMaterial(v),d.push(v)}if(c.isGroup)return c.clear(),c.add(...d),c;return d[0]})}}var Mm="glTF",_a=12,Qp={JSON:1313821514,BIN:5130562};class Sm{constructor(e){this.name=gt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,_a),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Mm)throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");else if(this.header.version<2)throw Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-_a,s=new DataView(e,_a),r=0;while(r<i){let o=s.getUint32(r,!0);r+=4;let a=s.getUint32(r,!0);if(r+=4,a===Qp.JSON){let l=new Uint8Array(e,_a+r,o);this.content=n.decode(l)}else if(a===Qp.BIN){let l=_a+r;this.body=e.slice(l,l+o)}r+=o}if(this.content===null)throw Error("THREE.GLTFLoader: JSON content not found.")}}class bm{constructor(e,t){if(!t)throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=gt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,r=e.extensions[this.name].attributes,o={},a={},l={};for(let c in r){let h=Uu[c]||c.toLowerCase();o[h]=r[c]}for(let c in e.attributes){let h=Uu[c]||c.toLowerCase();if(r[c]!==void 0){let u=n.accessors[e.attributes[c]],d=no[u.componentType];l[h]=d.name,a[h]=u.normalized===!0}}return t.getDependency("bufferView",s).then(function(c){return new Promise(function(h,u){i.decodeDracoFile(c,function(d){for(let f in d.attributes){let _=d.attributes[f],x=a[f];if(x!==void 0)_.normalized=x}h(d)},o,l,Vn,u)})})}}class wm{constructor(){this.name=gt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0)e.channel=t.texCoord;if(t.offset!==void 0)e.offset.fromArray(t.offset);if(t.rotation!==void 0)e.rotation=t.rotation;if(t.scale!==void 0)e.repeat.fromArray(t.scale);if(t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}}class Tm{constructor(){this.name=gt.KHR_MESH_QUANTIZATION}}class Ou extends cs{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let r=0;r!==i;r++)t[r]=n[s+r];return t}interpolate_(e,t,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=o*2,l=o*3,c=i-t,h=(n-t)/c,u=h*h,d=u*h,f=e*l,_=f-l,x=-2*d+3*u,p=d-u,g=1-x,v=p-u+h;for(let b=0;b!==o;b++){let S=r[_+b+o],E=r[_+b+a]*c,M=r[f+b+o],m=r[f+b]*c;s[b]=g*S+v*E+x*M+p*m}return s}}var Uv=new wt;class Em extends Ou{interpolate_(e,t,n,i){let s=super.interpolate_(e,t,n,i);return Uv.fromArray(s).normalize().toArray(s),s}}var ci={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},no={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},em={9728:In,9729:un,9984:zr,9985:cl,9986:zo,9987:yi},tm={33071:Br,33648:ll,10497:Di},Pu={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Uu={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Os={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Fv={CUBICSPLINE:void 0,LINEAR:gl,STEP:Lh},Lu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Ov(e){if(e.DefaultMaterial===void 0)e.DefaultMaterial=new dn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Pi});return e.DefaultMaterial}function hr(e,t,n){for(let i in n.extensions)if(e[i]===void 0)t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[i]=n.extensions[i]}function Hi(e,t){if(t.extras!==void 0)if(typeof t.extras==="object")Object.assign(e.userData,t.extras);else console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras)}function Bv(e,t,n){let i=!1,s=!1,r=!1;for(let c=0,h=t.length;c<h;c++){let u=t[c];if(u.POSITION!==void 0)i=!0;if(u.NORMAL!==void 0)s=!0;if(u.COLOR_0!==void 0)r=!0;if(i&&s&&r)break}if(!i&&!s&&!r)return Promise.resolve(e);let o=[],a=[],l=[];for(let c=0,h=t.length;c<h;c++){let u=t[c];if(i){let d=u.POSITION!==void 0?n.getDependency("accessor",u.POSITION):e.attributes.position;o.push(d)}if(s){let d=u.NORMAL!==void 0?n.getDependency("accessor",u.NORMAL):e.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?n.getDependency("accessor",u.COLOR_0):e.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];if(i)e.morphAttributes.position=h;if(s)e.morphAttributes.normal=u;if(r)e.morphAttributes.color=d;return e.morphTargetsRelative=!0,e})}function zv(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,i=t.weights.length;n<i;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let i=0,s=n.length;i<s;i++)e.morphTargetDictionary[n[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function kv(e){let t,n=e.extensions&&e.extensions[gt.KHR_DRACO_MESH_COMPRESSION];if(n)t="draco:"+n.bufferView+":"+n.indices+":"+Du(n.attributes);else t=e.indices+":"+Du(e.attributes)+":"+e.mode;if(e.targets!==void 0)for(let i=0,s=e.targets.length;i<s;i++)t+=":"+Du(e.targets[i]);return t}function Du(e){let t="",n=Object.keys(e).sort();for(let i=0,s=n.length;i<s;i++)t+=n[i]+":"+e[n[i]]+";";return t}function Fu(e){switch(e){case Int8Array:return 0.007874015748031496;case Uint8Array:return 0.00392156862745098;case Int16Array:return 0.00003051850947599719;case Uint16Array:return 0.000015259021896696422;default:throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Hv(e){if(e.search(/\.jpe?g($|\?)/i)>0||e.search(/^data\:image\/jpeg/)===0)return"image/jpeg";if(e.search(/\.webp($|\?)/i)>0||e.search(/^data\:image\/webp/)===0)return"image/webp";if(e.search(/\.ktx2($|\?)/i)>0||e.search(/^data\:image\/ktx2/)===0)return"image/ktx2";return"image/png"}var Gv=new Ee;class Am{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Nv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;let a=o.match(/Version\/(\d+)/);i=n&&a?parseInt(a[1],10):-1,s=o.indexOf("Firefox")>-1,r=s?o.match(/Firefox\/([0-9]+)\./)[1]:-1}if(typeof createImageBitmap>"u"||n&&i<17||s&&r<98)this.textureLoader=new Dl(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache);else this.textureLoader=new Ol(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache);if(this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new na(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),this.options.withCredentials||this.options.crossOrigin==="use-credentials")this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){let o={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return hr(s,o,i),Hi(o,i),Promise.all(n._invokeAll(function(a){return a.afterRoot&&a.afterRoot(o)})).then(function(){for(let a of o.scenes)a.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){let r=t[i].joints;for(let o=0,a=r.length;o<a;o++)e[r[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){let r=e[i];if(r.mesh!==void 0){if(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0)n[r.mesh].isSkinnedMesh=!0}if(r.camera!==void 0)this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){if(t===void 0)return;if(e.refs[t]===void 0)e.refs[t]=e.uses[t]=0;e.refs[t]++}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),s=(r,o)=>{let a=this.associations.get(r);if(a!=null)this.associations.set(o,a);for(let[l,c]of r.children.entries())s(c,o.children[l])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let s=e(t[i]);if(s)n.push(s)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[gt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(s,r){n.load(Us.resolveURL(t.uri,i.path),s,void 0,function(){r(Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let r=Pu[i.type],o=no[i.componentType],a=i.normalized===!0,l=new o(i.count*r);return Promise.resolve(new mt(l,r,a))}let s=[];if(i.bufferView!==void 0)s.push(this.getDependency("bufferView",i.bufferView));else s.push(null);if(i.sparse!==void 0)s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView));return Promise.all(s).then(function(r){let o=r[0],a=Pu[i.type],l=no[i.componentType],c=l.BYTES_PER_ELEMENT,h=c*a,u=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,f=i.normalized===!0,_,x;if(d&&d!==h){let p=Math.floor(u/d),g="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,v=t.cache.get(g);if(!v)_=new l(o,p*d,i.count*d/c),v=new Ko(_,d/c),t.cache.add(g,v);x=new Gr(v,a,u%d/c,f)}else{if(o===null)_=new l(i.count*a);else _=new l(o,u,i.count*a);x=new mt(_,a,f)}if(i.sparse!==void 0){let p=Pu.SCALAR,g=no[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,b=i.sparse.values.byteOffset||0,S=new g(r[1],v,i.sparse.count*p),E=new l(r[2],b,i.sparse.count*a);if(o!==null)x=new mt(x.array.slice(),x.itemSize,x.normalized);x.normalized=!1;for(let M=0,m=S.length;M<m;M++){let y=S[M];if(x.setX(y,E[M*a]),a>=2)x.setY(y,E[M*a+1]);if(a>=3)x.setZ(y,E[M*a+2]);if(a>=4)x.setW(y,E[M*a+3]);if(a>=5)throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}x.normalized=f}return x})}loadTexture(e){let t=this.json,n=this.options,s=t.textures[e].source,r=t.images[s],o=this.textureLoader;if(r.uri){let a=n.manager.getHandler(r.uri);if(a!==null)o=a}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){let i=this,s=this.json,r=s.textures[e],o=s.images[t],a=(o.uri||o.bufferView)+":"+r.sampler;if(this.textureCache[a])return this.textureCache[a];let l=this.loadImageSource(t,n).then(function(c){if(c.flipY=!1,c.name=r.name||o.name||"",c.name===""&&typeof o.uri==="string"&&o.uri.startsWith("data:image/")===!1)c.name=o.uri;let u=(s.samplers||{})[r.sampler]||{};return c.magFilter=em[u.magFilter]||un,c.minFilter=em[u.minFilter]||yi,c.wrapS=tm[u.wrapS]||Di,c.wrapT=tm[u.wrapT]||Di,c.generateMipmaps=!c.isCompressedTexture&&c.minFilter!==In&&c.minFilter!==un,i.associations.set(c,{textures:e}),c}).catch(function(){return null});return this.textureCache[a]=l,l}loadImageSource(e,t){let n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then((u)=>u.clone());let r=i.images[e],o=self.URL||self.webkitURL,a=r.uri||"",l=!1,c;if(t.isKTX2Loader===!0&&r.bufferView!==void 0)c=n.getDependency("bufferView",r.bufferView).then(function(u){return new Promise(function(d,f){t.parse(u,d,f)})});else{if(r.bufferView!==void 0)a=n.getDependency("bufferView",r.bufferView).then(function(u){l=!0;let d=new Blob([u],{type:r.mimeType});return a=o.createObjectURL(d),a});else if(r.uri===void 0)throw Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");c=Promise.resolve(a).then(function(u){return new Promise(function(d,f){let _=d;if(t.isImageBitmapLoader===!0)_=function(x){let p=new ln(x);p.needsUpdate=!0,d(p)};t.load(Us.resolveURL(u,s.path),_,void 0,f)})})}let h=c.then(function(u){if(l===!0)o.revokeObjectURL(a);return Hi(u,r),u.userData.mimeType=r.mimeType||Hv(r.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",a),u});return this.sourceCache[e]=h,h}assignTexture(e,t,n,i){let s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0)r=r.clone(),r.channel=n.texCoord;if(s.extensions[gt.KHR_TEXTURE_TRANSFORM]){let o=n.extensions!==void 0?n.extensions[gt.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let a=s.associations.get(r);r=s.extensions[gt.KHR_TEXTURE_TRANSFORM].extendTexture(r,o),s.associations.set(r,a)}}if(i!==void 0)r.colorSpace=i;return e[t]=r,r})}assignFinalMaterial(e){let{geometry:t,material:n}=e,i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,r=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+n.uuid,a=this.cache.get(o);if(!a)a=new Jo,On.prototype.copy.call(a,n),a.color.copy(n.color),a.map=n.map,a.sizeAttenuation=!1,this.cache.add(o,a);n=a}else if(e.isLine){let o="LineBasicMaterial:"+n.uuid,a=this.cache.get(o);if(!a)a=new jo,On.prototype.copy.call(a,n),a.color.copy(n.color),a.map=n.map,this.cache.add(o,a);n=a}if(i||s||r){let o="ClonedMaterial:"+n.uuid+":";if(i)o+="derivative-tangents:";if(s)o+="vertex-colors:";if(r)o+="flat-shading:";let a=this.cache.get(o);if(!a){if(a=n.clone(),s)a.vertexColors=!0;if(r)a.flatShading=!0;if(i){if(a.normalScale)a.normalScale.y*=-1;if(a.clearcoatNormalScale)a.clearcoatNormalScale.y*=-1}this.cache.add(o,a),this.associations.set(a,this.associations.get(n))}n=a}e.material=n}getMaterialType(){return dn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,s=n.materials[e],r,o={},a=s.extensions||{},l=[];if(a[gt.KHR_MATERIALS_UNLIT]){let h=i[gt.KHR_MATERIALS_UNLIT];r=h.getMaterialType(),l.push(h.extendParams(o,s,t))}else{let h=s.pbrMetallicRoughness||{};if(o.color=new Me(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let u=h.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],Vn),o.opacity=u[3]}if(h.baseColorTexture!==void 0)l.push(t.assignTexture(o,"map",h.baseColorTexture,Es));if(o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0)l.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),l.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture));r=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}if(s.doubleSided===!0)o.side=xt;let c=s.alphaMode||Lu.OPAQUE;if(c===Lu.BLEND)o.transparent=!0,o.depthWrite=!1;else if(o.transparent=!1,c===Lu.MASK)o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:0.5;if(s.normalTexture!==void 0&&r!==Xn){if(l.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new Te(1,1),s.normalTexture.scale!==void 0){let h=s.normalTexture.scale;o.normalScale.set(h,h)}}if(s.occlusionTexture!==void 0&&r!==Xn){if(l.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0)o.aoMapIntensity=s.occlusionTexture.strength}if(s.emissiveFactor!==void 0&&r!==Xn){let h=s.emissiveFactor;o.emissive=new Me().setRGB(h[0],h[1],h[2],Vn)}if(s.emissiveTexture!==void 0&&r!==Xn)l.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,Es));return Promise.all(l).then(function(){let h=new r(o);if(s.name)h.name=s.name;if(Hi(h,s),t.associations.set(h,{materials:e}),s.extensions)hr(i,h,s);return h})}createUniqueName(e){let t=Ct.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[gt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(a){return nm(a,o,t)})}let r=[];for(let o=0,a=e.length;o<a;o++){let l=e[o],c=kv(l),h=i[c];if(h)r.push(h.promise);else{let u;if(l.extensions&&l.extensions[gt.KHR_DRACO_MESH_COMPRESSION])u=s(l);else u=nm(new At,l,t);if(l.mode===ci.TRIANGLE_STRIP)u=u.then((d)=>Iu(d,Ho));else if(l.mode===ci.TRIANGLE_FAN)u=u.then((d)=>Iu(d,kr));i[c]={primitive:l,promise:u},r.push(u)}}return Promise.all(r)}loadMesh(e){let t=this,n=this.json,i=this.extensions,s=n.meshes[e],r=s.primitives,o=[];for(let a=0,l=r.length;a<l;a++){let c=r[a].material===void 0?Ov(this.cache):this.getDependency("material",r[a].material);o.push(c)}return o.push(t.loadGeometries(r)),Promise.all(o).then(async function(a){let l=a.slice(0,a.length-1),c=a[a.length-1],h=[];for(let d=0,f=c.length;d<f;d++){let _=c[d],x=r[d],p,g=l[d];if(x.mode===ci.TRIANGLES||x.mode===ci.TRIANGLE_STRIP||x.mode===ci.TRIANGLE_FAN||x.mode===void 0){let v=s.isSkinnedMesh===!0,b=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");if(v&&b===!1)console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.");if(p=v&&b?new As(_,g):new nt(_,g),p.isSkinnedMesh===!0)p.normalizeSkinWeights()}else if(x.mode===ci.LINES)p=new vl(_,g);else if(x.mode===ci.LINE_STRIP)p=new Vr(_,g);else if(x.mode===ci.LINE_LOOP)p=new Ml(_,g);else if(x.mode===ci.POINTS)p=new Sl(_,g);else throw Error("THREE.GLTFLoader: Primitive mode unsupported: "+x.mode);if(Object.keys(p.geometry.morphAttributes).length>0)zv(p,s);if(p.name=t.createUniqueName(s.name||"mesh_"+e),Hi(p,s),x.extensions)hr(i,p,x);t.assignFinalMaterial(p),h.push(p)}for(let d=0,f=h.length;d<f;d++)t.associations.set(h[d],{meshes:e,primitives:d});if(h.length===1){if(s.extensions)hr(i,h[0],s);return h[0]}let u=new Wt;if(s.extensions)hr(i,u,s);t.associations.set(u,{meshes:e});for(let d=0,f=h.length;d<f;d++)u.add(h[d]);return u})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}if(n.type==="perspective")t=new vn(It.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2000000);else if(n.type==="orthographic")t=new $r(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar);if(n.name)t.name=this.createUniqueName(n.name);return Hi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));if(t.inverseBindMatrices!==void 0)n.push(this.getDependency("accessor",t.inverseBindMatrices));else n.push(null);return Promise.all(n).then(function(i){let s=i.pop(),r=i,o=[],a=[];for(let l=0,c=r.length;l<c;l++){let h=r[l];if(h){o.push(h);let u=new Ee;if(s!==null)u.fromArray(s.array,l*16);a.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new as(o,a)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,r=[],o=[],a=[],l=[],c=[];for(let h=0,u=i.channels.length;h<u;h++){let d=i.channels[h],f=i.samplers[d.sampler],_=d.target,x=_.node,p=i.parameters!==void 0?i.parameters[f.input]:f.input,g=i.parameters!==void 0?i.parameters[f.output]:f.output;if(_.node===void 0)continue;r.push(this.getDependency("node",x)),o.push(this.getDependency("accessor",p)),a.push(this.getDependency("accessor",g)),l.push(f),c.push(_)}return Promise.all([Promise.all(r),Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c)]).then(function(h){let u=h[0],d=h[1],f=h[2],_=h[3],x=h[4],p=[];for(let v=0,b=u.length;v<b;v++){let S=u[v],E=d[v],M=f[v],m=_[v],y=x[v];if(S===void 0)continue;if(S.updateMatrix)S.updateMatrix();let R=n._createAnimationTracks(S,E,M,m,y);if(R)for(let C=0;C<R.length;C++)p.push(R[C])}let g=new Ll(s,void 0,p);return Hi(g,i),g})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];if(i.mesh===void 0)return null;return n.getDependency("mesh",i.mesh).then(function(s){let r=n._getNodeRef(n.meshCache,i.mesh,s);if(i.weights!==void 0)r.traverse(function(o){if(!o.isMesh)return;for(let a=0,l=i.weights.length;a<l;a++)o.morphTargetInfluences[a]=i.weights[a]});return r})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),r=[],o=i.children||[];for(let l=0,c=o.length;l<c;l++)r.push(n.getDependency("node",o[l]));let a=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),a]).then(function(l){let c=l[0],h=l[1],u=l[2];if(u!==null)c.traverse(function(d){if(!d.isSkinnedMesh)return;d.bind(u,Gv)});for(let d=0,f=h.length;d<f;d++)c.add(h[d]);if(c.userData.pivot!==void 0&&h.length>0){let d=c.userData.pivot,f=h[0];c.pivot=new I().fromArray(d),c.position.x-=d[0],c.position.y-=d[1],c.position.z-=d[2],f.position.set(0,0,0),delete c.userData.pivot}return c})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let s=t.nodes[e],r=s.name?i.createUniqueName(s.name):"",o=[],a=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});if(a)o.push(a);if(s.camera!==void 0)o.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)}));return i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){o.push(l)}),this.nodeCache[e]=Promise.all(o).then(function(l){let c;if(s.isBone===!0)c=new Fi;else if(l.length>1)c=new Wt;else if(l.length===1)c=l[0];else c=new Xt;if(c!==l[0])for(let h=0,u=l.length;h<u;h++)c.add(l[h]);if(s.name)c.userData.name=s.name,c.name=r;if(Hi(c,s),s.extensions)hr(n,c,s);if(s.matrix!==void 0){let h=new Ee;h.fromArray(s.matrix),c.applyMatrix4(h)}else{if(s.translation!==void 0)c.position.fromArray(s.translation);if(s.rotation!==void 0)c.quaternion.fromArray(s.rotation);if(s.scale!==void 0)c.scale.fromArray(s.scale)}if(!i.associations.has(c))i.associations.set(c,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){let h=i.associations.get(c);i.associations.set(c,{...h})}return i.associations.get(c).nodes=e,c}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,s=new Wt;if(n.name)s.name=i.createUniqueName(n.name);if(Hi(s,n),n.extensions)hr(t,s,n);let r=n.nodes||[],o=[];for(let a=0,l=r.length;a<l;a++)o.push(i.getDependency("node",r[a]));return Promise.all(o).then(function(a){for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u.parent!==null)s.add(jp(u));else s.add(u)}let l=(c)=>{let h=new Map;for(let[u,d]of i.associations)if(u instanceof On||u instanceof ln)h.set(u,d);return c.traverse((u)=>{let d=i.associations.get(u);if(d!=null)h.set(u,d)}),h};return i.associations=l(s),s})}_createAnimationTracks(e,t,n,i,s){let r=[],o=e.name?e.name:e.uuid,a=[];function l(d){if(d.morphTargetInfluences)a.push(d.name?d.name:d.uuid)}if(Os[s.path]===Os.weights){if(l(e),e.isGroup)e.children.forEach(l)}else a.push(o);let c;switch(Os[s.path]){case Os.weights:c=Ps;break;case Os.rotation:c=Ls;break;case Os.translation:case Os.scale:c=or;break;default:switch(n.itemSize){case 1:c=Ps;break;case 2:case 3:default:c=or;break}break}let h=i.interpolation!==void 0?Fv[i.interpolation]:gl,u=this._getArrayFromAccessor(n);for(let d=0,f=a.length;d<f;d++){let _=new c(a[d]+"."+Os[s.path],t.array,u,h);if(i.interpolation==="CUBICSPLINE")this._createCubicSplineTrackInterpolant(_);r.push(_)}return r}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Fu(t.constructor),i=new Float32Array(t.length);for(let s=0,r=t.length;s<r;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){return new(this instanceof Ls?Em:Ou)(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function Vv(e,t,n){let i=t.attributes,s=new ai;if(i.POSITION!==void 0){let a=n.json.accessors[i.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new I(l[0],l[1],l[2]),new I(c[0],c[1],c[2])),a.normalized){let h=Fu(no[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=t.targets;if(r!==void 0){let a=new I,l=new I;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=n.json.accessors[u.POSITION],f=d.min,_=d.max;if(f!==void 0&&_!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(_[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(_[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(_[2]))),d.normalized){let x=Fu(no[d.componentType]);l.multiplyScalar(x)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}e.boundingBox=s;let o=new Wn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,e.boundingSphere=o}function nm(e,t,n){let i=t.attributes,s=[];function r(o,a){return n.getDependency("accessor",o).then(function(l){e.setAttribute(a,l)})}for(let o in i){let a=Uu[o]||o.toLowerCase();if(a in e.attributes)continue;s.push(r(i[o],a))}if(t.indices!==void 0&&!e.index){let o=n.getDependency("accessor",t.indices).then(function(a){e.setIndex(a)});s.push(o)}if(pt.workingColorSpace!==Vn&&"COLOR_0"in i)console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${pt.workingColorSpace}" not supported.`);return Hi(e,t),Vv(e,t,n),Promise.all(s).then(function(){return t.targets!==void 0?Bv(e,t.targets,n):e})}var Rm={type:"change"},zu={type:"start"},Im={type:"end"},jl=new rs,Cm=new ni,Wv=Math.cos(70*It.DEG2RAD),gn=new I,zn=2*Math.PI,Pt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Bu=0.000001;class ku extends zl{constructor(e,t=null){super(e,t);if(this.state=Pt.NONE,this.target=new I,this.cursor=new I,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=0.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ss.ROTATE,MIDDLE:Ss.DOLLY,RIGHT:Ss.PAN},this.touches={ONE:bs.ROTATE,TWO:bs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new I,this._lastQuaternion=new wt,this._lastTargetPosition=new I,this._quat=new wt().setFromUnitVectors(e.up,new I(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ra,this._sphericalDelta=new ra,this._scale=1,this._panOffset=new I,this._rotateStart=new Te,this._rotateEnd=new Te,this._rotateDelta=new Te,this._panStart=new Te,this._panEnd=new Te,this._panDelta=new Te,this._dollyStart=new Te,this._dollyEnd=new Te,this._dollyDelta=new Te,this._dollyDirection=new I,this._mouse=new Te,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=qv.bind(this),this._onPointerDown=Xv.bind(this),this._onPointerUp=$v.bind(this),this._onContextMenu=eM.bind(this),this._onMouseWheel=Kv.bind(this),this._onKeyDown=jv.bind(this),this._onTouchStart=Jv.bind(this),this._onTouchMove=Qv.bind(this),this._onMouseDown=Yv.bind(this),this._onMouseMove=Zv.bind(this),this._interceptControlDown=tM.bind(this),this._interceptControlUp=nM.bind(this),this.domElement!==null)this.connect(this.domElement);this.update()}set cursorStyle(e){if(this._cursorStyle=e,e==="grab")this.domElement.style.cursor="grab";else this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){if(this.state=Pt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab")this.domElement.style.cursor=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){if(this._domElementKeyEvents!==null)this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(Rm),this.update(),this.state=Pt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;if(gn.copy(t).sub(this.target),gn.applyQuaternion(this._quat),this._spherical.setFromVector3(gn),this.autoRotate&&this.state===Pt.NONE)this._rotateLeft(this._getAutoRotationAngle(e));if(this.enableDamping)this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor;else this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi;let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;if(isFinite(n)&&isFinite(i)){if(n<-Math.PI)n+=zn;else if(n>Math.PI)n-=zn;if(i<-Math.PI)i+=zn;else if(i>Math.PI)i-=zn;if(n<=i)this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta));else this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)}if(this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0)this.target.addScaledVector(this._panOffset,this.dampingFactor);else this.target.add(this._panOffset);this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=r!=this._spherical.radius}if(gn.setFromSpherical(this._spherical),gn.applyQuaternion(this._quatInverse),t.copy(this.target).add(gn),this.object.lookAt(this.target),this.enableDamping===!0)this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor);else this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0);if(this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){let o=gn.length();r=this._clampDistance(o*this._scale);let a=o-r;this.object.position.addScaledVector(this._dollyDirection,a),this.object.updateMatrixWorld(),s=!!a}else if(this.object.isOrthographicCamera){let o=new I(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=a!==this.object.zoom;let l=new I(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),r=gn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;if(r!==null)if(this.screenSpacePanning)this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position);else if(jl.origin.copy(this.object.position),jl.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(jl.direction))<Wv)this.object.lookAt(this.target);else Cm.setFromNormalAndCoplanarPoint(this.object.up,this.target),jl.intersectPlane(Cm,this.target)}else if(this.object.isOrthographicCamera){let r=this.object.zoom;if(this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom)this.object.updateProjectionMatrix(),s=!0}if(this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>Bu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Bu||this._lastTargetPosition.distanceToSquared(this.target)>Bu)return this.dispatchEvent(Rm),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0;return!1}_getAutoRotationAngle(e){if(e!==null)return zn/60*this.autoRotateSpeed*e;else return zn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*0.01);return Math.pow(0.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){gn.setFromMatrixColumn(t,0),gn.multiplyScalar(-e),this._panOffset.add(gn)}_panUp(e,t){if(this.screenSpacePanning===!0)gn.setFromMatrixColumn(t,1);else gn.setFromMatrixColumn(t,0),gn.crossVectors(this.object.up,gn);gn.multiplyScalar(e),this._panOffset.add(gn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let i=this.object.position;gn.copy(i).sub(this.target);let s=gn.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/n.clientHeight,this.object.matrix),this._panUp(2*t*s/n.clientHeight,this.object.matrix)}else if(this.object.isOrthographicCamera)this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix);else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1}_dollyOut(e){if(this.object.isPerspectiveCamera||this.object.isOrthographicCamera)this._scale/=e;else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1}_dollyIn(e){if(this.object.isPerspectiveCamera||this.object.isOrthographicCamera)this._scale*=e;else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),i=e-n.left,s=t-n.top,r=n.width,o=n.height;this._mouse.x=i/r*2-1,this._mouse.y=-(s/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(zn*this._rotateDelta.x/t.clientHeight),this._rotateUp(zn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){if(this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0)this._dollyOut(this._getZoomScale(this._dollyDelta.y));else if(this._dollyDelta.y<0)this._dollyIn(this._getZoomScale(this._dollyDelta.y));if(this._dollyStart.copy(this._dollyEnd),this.zoomToCursor)this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize();this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){if(this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0)this._dollyIn(this._getZoomScale(e.deltaY));else if(e.deltaY>0)this._dollyOut(this._getZoomScale(e.deltaY));this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateUp(zn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(0,this.keyPanSpeed);t=!0;break;case this.keys.BOTTOM:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateUp(-zn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(0,-this.keyPanSpeed);t=!0;break;case this.keys.LEFT:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateLeft(zn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(this.keyPanSpeed,0);t=!0;break;case this.keys.RIGHT:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate)this._rotateLeft(-zn*this.keyRotateSpeed/this.domElement.clientHeight)}else if(this.enablePan)this._pan(-this.keyPanSpeed,0);t=!0;break}if(t)e.preventDefault(),this.update()}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._panStart.set(n,i)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,s=Math.sqrt(n*n+i*i);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){if(this.enableZoom)this._handleTouchStartDolly(e);if(this.enablePan)this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){if(this.enableZoom)this._handleTouchStartDolly(e);if(this.enableRotate)this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),i=0.5*(e.pageX+n.x),s=0.5*(e.pageY+n.y);this._rotateEnd.set(i,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(zn*this._rotateDelta.x/t.clientHeight),this._rotateUp(zn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=0.5*(e.pageX+t.x),i=0.5*(e.pageY+t.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,s=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let r=(e.pageX+t.x)*0.5,o=(e.pageY+t.y)*0.5;this._updateZoomParameters(r,o)}_handleTouchMoveDollyPan(e){if(this.enableZoom)this._handleTouchMoveDolly(e);if(this.enablePan)this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){if(this.enableZoom)this._handleTouchMoveDolly(e);if(this.enableRotate)this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];if(t===void 0)t=new Te,this._pointerPositions[e.pointerId]=t;t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}if(e.ctrlKey&&!this._controlActive)n.deltaY*=10;return n}}function Xv(e){if(this.enabled===!1)return;if(this._pointers.length===0)this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp);if(this._isTrackingPointer(e))return;if(this._addPointer(e),e.pointerType==="touch")this._onTouchStart(e);else this._onMouseDown(e);if(this._cursorStyle==="grab")this.domElement.style.cursor="grabbing"}function qv(e){if(this.enabled===!1)return;if(e.pointerType==="touch")this._onTouchMove(e);else this._onMouseMove(e)}function $v(e){switch(this._removePointer(e),this._pointers.length){case 0:if(this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Im),this.state=Pt.NONE,this._cursorStyle==="grab")this.domElement.style.cursor="grab";break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y});break}}function Yv(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Ss.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=Pt.DOLLY;break;case Ss.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=Pt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=Pt.ROTATE}break;case Ss.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=Pt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=Pt.PAN}break;default:this.state=Pt.NONE}if(this.state!==Pt.NONE)this.dispatchEvent(zu)}function Zv(e){switch(this.state){case Pt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case Pt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case Pt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e);break}}function Kv(e){if(this.enabled===!1||this.enableZoom===!1||this.state!==Pt.NONE)return;e.preventDefault(),this.dispatchEvent(zu),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(Im)}function jv(e){if(this.enabled===!1)return;this._handleKeyDown(e)}function Jv(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case bs.ROTATE:if(this.enableRotate===!1){this.state=Pt.NONE;break}this._handleTouchStartRotate(e),this.state=Pt.TOUCH_ROTATE;break;case bs.PAN:if(this.enablePan===!1){this.state=Pt.NONE;break}this._handleTouchStartPan(e),this.state=Pt.TOUCH_PAN;break;default:this.state=Pt.NONE}break;case 2:switch(this.touches.TWO){case bs.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=Pt.TOUCH_DOLLY_PAN;break;case bs.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=Pt.TOUCH_DOLLY_ROTATE;break;default:this.state=Pt.NONE}break;default:this.state=Pt.NONE}if(this.state!==Pt.NONE)this.dispatchEvent(zu)}function Qv(e){switch(this._trackPointer(e),this.state){case Pt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case Pt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case Pt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case Pt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=Pt.NONE}}function eM(e){if(this.enabled===!1)return;e.preventDefault()}function tM(e){if(e.key==="Control")this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0})}function nM(e){if(e.key==="Control")this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0})}class Hu extends Hr{constructor(){super();this.name="RoomEnvironment",this.position.y=-3.5;let e=new Oi;e.deleteAttribute("uv");let t=new dn({side:Cn}),n=new dn,i=new qr(16777215,900,28,2);i.position.set(0.418,16.199,0.3),this.add(i);let s=new nt(e,t);s.position.set(-0.757,13.219,0.717),s.scale.set(31.713,28.305,28.591),this.add(s);let r=new Rs(e,n,6),o=new Xt;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-0.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),r.setMatrixAt(0,o.matrix),o.position.set(-5.607,-0.754,-0.758),o.rotation.set(0,0.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),r.setMatrixAt(1,o.matrix),o.position.set(6.167,0.857,7.803),o.rotation.set(0,0.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),r.setMatrixAt(2,o.matrix),o.position.set(-2.017,0.018,6.124),o.rotation.set(0,0.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),r.setMatrixAt(3,o.matrix),o.position.set(2.291,-0.756,-2.621),o.rotation.set(0,-0.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),r.setMatrixAt(4,o.matrix),o.position.set(-2.193,-0.369,-5.547),o.rotation.set(0,0.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),r.setMatrixAt(5,o.matrix),this.add(r);let a=new nt(e,io(50));a.position.set(-16.116,14.37,8.208),a.scale.set(0.1,2.428,2.739),this.add(a);let l=new nt(e,io(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(0.1,2.425,2.751),this.add(l);let c=new nt(e,io(17));c.position.set(14.904,12.198,-1.832),c.scale.set(0.15,4.265,6.331),this.add(c);let h=new nt(e,io(43));h.position.set(-0.462,8.89,14.52),h.scale.set(4.38,5.441,0.088),this.add(h);let u=new nt(e,io(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,0.1),this.add(u);let d=new nt(e,io(100));d.position.set(0,20,0),d.scale.set(1,0.1,1),this.add(d)}dispose(){super.dispose();let e=new Set;this.traverse((t)=>{if(t.isMesh)e.add(t.geometry),e.add(t.material)});for(let t of e)t.dispose()}}function io(e){return new Il({color:0,emissive:16777215,emissiveIntensity:e})}var Ql=Math.hypot(0.35,1),iM=new I(0.35/Ql,-1/Ql,0),sM=new I(1/Ql,0.35/Ql,0),Pm=0.52,Lm=0.54,Jl=(e)=>new I(...e),We={pocket:{w:[0.635,1.45,0.705],d:[-0.9,-0.02,0.4],p:[-0.1,0,-1],e:[1,-0.05,-0.25],c:0.16,s:-0.1,t:0.05,g:0},exit:{w:[1.14,1.46,0.47],d:[-0.9,-0.02,0.43],p:[-0.1,0,-1],e:[1,-0.05,-0.35],c:0.02,s:-0.06,t:0.05,g:0},hang:{w:[1.12,1.17,0.2],d:[0.16,-1,0.1],p:[-0.45,0,-0.9],e:[0.8,0.1,-1],c:0.12,s:0.12,t:0.15,g:0},up:{w:[1.2,2.42,0.42],d:[0.12,1,0.08],p:[0,-0.05,1],e:[0.9,-0.7,-0.1],c:0.02,s:0.3,t:-0.1,g:0},clap:{w:[0.42,1.66,1.02],d:[-0.1,0.62,0.72],p:[-1,0.05,0.1],e:[1,-0.5,0.1],c:0.06,s:0.1,t:0,g:1},reach:{w:[1.02,2.32,0.3],d:[-0.35,0.85,-0.25],p:[-0.8,0,-0.4],e:[1,0.1,0.2],c:0,s:0.2,t:-0.2,g:0},chin:{w:[0.36,2.08,1.1],d:[-0.2,0.95,-0.1],p:[-0.35,0,-1],e:[1,-0.7,0.1],c:0.55,s:-0.05,t:-0.2,g:0.5},across:{w:[0.62,1.62,1.02],d:[-1,0.05,0.2],p:[0,-0.2,-1],e:[1,-0.3,0.1],c:0.1,s:-0.05,t:0.1,g:0.5},belly:{w:[0.6,1.5,1.04],d:[-0.95,-0.15,0.18],p:[0,0,-1],e:[1,0.1,0.1],c:0.12,s:0.1,t:0.1,g:0.4},cheeks:{w:[0.92,2.12,0.84],d:[-0.12,1,0.06],p:[-0.85,0,0.5],e:[1,-0.7,0.1],c:0.06,s:0.16,t:-0.1,g:0.3},cheer:{w:[1.26,2.28,0.46],d:[0.42,0.95,0.1],p:[0,-0.05,1],e:[1,-0.6,-0.1],c:0.02,s:0.26,t:-0.1,g:0},hips:{w:[1.06,1.36,0.4],d:[-0.75,-0.45,0.45],p:[-0.3,-0.3,-1],e:[1,0.15,-0.5],c:0.55,s:-0.05,t:0.1,g:0},droop:{w:[1.02,1.1,0.42],d:[0.02,-1,0.16],p:[-0.5,0,-0.85],e:[0.8,0.1,-1],c:0.25,s:0,t:0.2,g:0.3},dance:{w:[1.08,1.62,0.62],d:[0.25,0.45,0.8],p:[-0.4,-0.8,0.2],e:[0.9,-0.6,-0.3],c:0.35,s:0.2,t:0.1,g:0}},us=new I,so=new I,Dm=new I,Nm=new Ee,rM=new Ee,Um=new wt,Fm=new wt;function Gu(e,t,n){if(us.copy(e).normalize(),so.copy(t).addScaledVector(us,-t.dot(us)),so.lengthSq()<0.00001)so.set(us.y,-us.x,0.01);return so.normalize(),Dm.crossVectors(us,so),n.makeBasis(us,so,Dm)}class ec{constructor(e,t,n){this.k=t==="L"?1:-1;let i=(s)=>e[s];this.sh=i("sh"+t),this.el=i("el"+t),this.ha=i("ha"+t),this.f=[0,1,2,3].map((s)=>[i(`f${t}${s}a`),i(`f${t}${s}b`)]),this.now={},this.vel={},this.lag=0,this.lv=0,this.d0=iM.clone(),this.o0=sM.clone(),this.d0.x*=this.k,this.o0.x*=this.k,this.p0=this.o0.clone().negate(),this.curl=new I().crossVectors(this.d0,this.p0).normalize(),this.fan=new I().crossVectors(this.d0,new I(0,0,1)).normalize(),this.shHome=this.sh.position.clone(),this.elHome=this.el.position.clone(),this.haHome=this.ha.position.clone(),this.set(We[n])}set(e){for(let t in e)this.now[t]=Array.isArray(e[t])?[...e[t]]:e[t],this.vel[t]=Array.isArray(e[t])?e[t].map(()=>0):0}go(e,t,n=1){let i=130*n*n,s=19.5*n,r=(a,l,c)=>(l+=((c-a)*i-l*s)*t,[a+l*t,l]);for(let a in e)if(Array.isArray(e[a]))for(let l=0;l<3;l++)[this.now[a][l],this.vel[a][l]]=r(this.now[a][l],this.vel[a][l],e[a][l]);else[this.now[a],this.vel[a]]=r(this.now[a],this.vel[a],e[a]);if(this.stop){for(let[a,l]of this.stop)if(this.now[a][0]<l){if(a==="w")this.lv-=this.vel.w[0]*0.8;this.now[a][0]=l,this.vel[a][0]=0}}let o=-(this.vel.w[1]*0.1+this.vel.w[2]*0.08);this.lv+=((o-this.lag)*210-this.lv*13)*t,this.lag+=this.lv*t}inside(){let e=We.exit.w,t=We.pocket.w,n=this.now.w,i=t.map((r,o)=>r-e[o]),s=It.clamp(i.reduce((r,o,a)=>r+o*(n[a]-e[a]),0)/i.reduce((r,o)=>r+o*o,0),0,1);return this.tuck=me(0.26,0.1,Math.hypot(...i.map((r,o)=>e[o]+r*s-n[o])))}solve(e,t,n){let i=this.inside();this.sh.position.copy(this.shHome),this.sh.position.x+=this.k*0.1*this.now.g,this.sh.position.z+=0.2*this.now.g,this.sh.updateWorldMatrix(!1,!1);let s=this.k,r=this.now,o=Nm.copy(e.matrixWorld).invert(),a=new I().setFromMatrixPosition(this.sh.matrixWorld).applyMatrix4(o),l=Jl([r.w[0]*s,r.w[1],r.w[2]]),c=l.clone();c.y+=this.lift??0;let h=Jl([r.d[0]*s,r.d[1],r.d[2]]);if(i)c.lerp(us.copy(l).add(n).applyMatrix4(t),i),h.normalize().lerp(us.copy(h).transformDirection(t),i);let u=c.clone().sub(a),d=u.length(),f=It.clamp(d/(Pm+Lm)*1.002,1+0.15*this.now.g,1.2),_=Pm*f,x=Lm*f,p=Math.min(d,(_+x)*0.999),g=u.normalize(),v=Jl([r.e[0]*s,r.e[1],r.e[2]]);v.addScaledVector(g,-v.dot(g)).normalize();let b=It.clamp((_*_+p*p-x*x)/(2*_*p),-1,1),S=a.clone().addScaledVector(g,_*b).addScaledVector(v,_*Math.sqrt(1-b*b)),E=a.clone().addScaledVector(g,p);this.bend=1-It.clamp((_*_+x*x-p*p)/(2*_*x),-1,1)*-1,this.bend=It.clamp(this.bend/1.6,0,1),this.el.position.copy(this.elHome).multiplyScalar(f),this.ha.position.copy(this.haHome).multiplyScalar(f);let M=rM.copy(Gu(this.d0,this.o0,new Ee)).invert(),m=(F,N,D)=>new wt().setFromRotationMatrix(Gu(F,N,new Ee).multiply(D));this.sh.parent.getWorldQuaternion(Um).premultiply(Fm.setFromRotationMatrix(Nm));let y=m(S.clone().sub(a),v,M),R=m(E.clone().sub(S),v,M),C=Gu(this.d0,this.p0,new Ee).invert(),A=m(h,Jl([r.p[0]*s,r.p[1],r.p[2]]),C);this.sh.quaternion.copy(Um.invert()).multiply(y),this.el.quaternion.copy(y).invert().multiply(R),this.ha.quaternion.copy(R).invert().multiply(A),this.qs=y,this.qe=R,this.f.forEach(([F,N],D)=>{let G=D===3,B=(G?r.t:r.c*(1+0.1*D))+this.lag*(G?0.4:1);F.quaternion.setFromAxisAngle(this.curl,B*1).multiply(Fm.setFromAxisAngle(this.fan,G?-0.95*i:(D-1)*r.s)),N.quaternion.setFromAxisAngle(this.curl,B*1.35)})}}var ds=(e,t)=>{for(let[n,i]of e)if(t<n)return i;return e[e.length-1][1]},Bn=(e,t,n)=>{let i={};for(let s in e)i[s]=Array.isArray(e[s])?e[s].map((r,o)=>r+(t[s][o]-r)*n):e[s]+(t[s]-e[s])*n;return i};var{PI:ro,sin:hi,cos:Bs,max:Vu,abs:t2}=Math,Bm=1.06,wi={bow:1.95,pump:2,leap:1.84,dance:5.2,jump:1.55,spin:2.35,wave:2.9,clap:3.1,hoodUp:3.1,hoodDown:2.6},zm=[["w",0.138],["d",-0.09]];function Om(e){let t=e-Math.floor(e);if(t<0.6){let i=t/0.6;return{z:0.3*(1-2*i),y:0,r:-0.195*me(0.19,0,i)+0.24*me(0.75,1,i)}}let n=(t-0.6)/0.4;return{z:0.6*me(0,1,n)-0.3,y:0.11*hi(ro*n)**2,r:0.24*me(0.54,0,n)-0.195*me(0.54,1,n)}}function xa(e){let t=new Map;for(let[i,s]of e){let r=Math.round(s*120);if(!t.has(r)||t.get(r)[0]>i)t.set(r,[i,s])}let n=Array.from(t.values());return(i)=>{let s=Bs(i),r=hi(i),o=1/0;for(let[a,l]of n)o=Math.min(o,0.42+(a-0.42)*s-l*r);return-o}}function km(e){let t=e*2*ro,n=hi(t-0.31);function i(s){let r=-s*Bs(t+0.27),o=Vu(0,r);return{...We.hang,w:[1.09-0.065*r,1.105+0.13*r*r+0.085*o,0.07+0.48*r],d:[0.08-0.23*r,-1+0.18*o,0.08+0.55*r],p:[-0.94,-0.12,-0.34],e:[0.63,0.02,-1],c:0.16+0.062*r,s:0.09-0.044*o,g:0.22*o}}return{left:i(1),right:i(-1),feet:[Om(e),Om(e+0.5)],bob:-0.032*Bs(2*t-0.75),sway:0.067*n,lean:0.037*n,twist:0.158*Bs(t-0.22),nod:0.028*Bs(2*t-0.91),yaw:-0.105*Bs(t-0.4),tilt:0.027*n}}var tc=[0.73,1.095,1.46,1.94,2.29];function Hm(e){let t=0;for(let a=1;a<tc.length;a++)if(e>(tc[a]+tc[a-1])*0.5)t=a;let n=e-tc[t],i=[1,0.76,0.85,1,0.72][t],s=n<0?me(-0.156,-0.043,n):me(0.159,0.024,n),r=me(-0.035,0.032,n)*me(0.166,0.032,n),o=(a)=>({...We.clap,w:[0.42+0.11*i-(0.405+0.11*i)*s,1.68+0.064*hi(e*4)+0.052*s+a*0.018,0.91+0.118*s],d:[0.18-0.3*s,0.61+0.09*s,0.75],c:0.084*(1-s),s:0.13-0.09*s});return{left:o(1),right:o(-1),impact:r*i,tilt:0.06*hi(e*4)}}function Gm(e){let t=me(0,0.46,e)*me(wi.dance,4.54,e),n=(e-0.28)*ro*2.02,i=hi(n),s=hi(n+0.35),r=me(1.4,2.13,e)*me(3.67,3.07,e),o=me(3.38,4,e),a=(c)=>{let h=Vu(0,-c*i)**2*t;return{y:0.12*h,x:c*0.108*h,z:(0.19+0.085*c)*h,r:-0.147*h,yaw:c*0.246*h}};function l(c){let h=c*hi(n+0.22),u=0.5+0.5*h,d={...We.dance,w:[1.13-0.13*u,1.42+0.61*u,0.42+0.37*u],d:[0.36-0.68*u,0.12+0.62*u,0.72],p:[-0.74,-0.53,0.21],c:0.4-0.31*u},f={...We.cheer,w:[1.18+0.22*u,1.71+0.66*u,0.26+0.21*u],d:[0.76,0.21+0.69*u,0.13]},_=c===1?{...We.up,w:[1.16,2.37+0.11*u,0.35]}:We.hips;return Bn(Bn(d,f,r),_,o)}return{left:l(1),right:l(-1),feet:[a(1),a(-1)],sway:0.165*s*t,lean:0.109*s*t,twist:0.315*hi(n-0.45)*t,crouch:(0.043+0.041*Bs(n*2-0.64))*t,yaw:-0.244*hi(n-0.68)*t,tilt:-0.185*hi(n-0.3)*t,nod:(0.028+0.065*Bs(n*2-1.23))*t}}function Vm(e){let t=me(0.04,0.39,e)*me(0.67,0.39,e),n=me(0.39,1.2,e),i=me(0.94,1.22,e)*me(1.63,1.22,e),s=me(0.86,1.26,e)*me(2.29,1.84,e),r=hi(ro*n),o=-ro-0.115*t+ro*n+0.168*i,a=me(0.14,0.62,e)*me(1.18,0.7,e);return{yaw:o,head:0.69*a-0.23*i,twist:0.35*a-0.27*i,lean:0.09*t-0.097*r+0.073*s,tilt:0.13*s,crouch:0.078*t+0.068*i,left:Bn({...We.hang,w:[1.12+0.35*r,1.22+0.48*r,0.16]},We.hips,s),right:Bn({...We.hang,w:[1.12+0.29*r,1.22+0.36*r,0.21]},{...We.up,w:[1.14,2.31,0.49],d:[0.42,0.96,0.13]},s),feet:[{r:0.115*r,y:0.022*r,x:-0.095*r,yaw:-0.34*r,z:0.048*s},{r:0.24*r,y:0.125*r,x:0.19*r,yaw:0.42*r,z:-0.17*r-0.048*s}]}}function Wm(e,t){let n=me(0,0.35,t)*me(wi[e],wi[e]-0.38,t),i=(l,c)=>Math.exp(-(((t-l)/c)**2)),s={left:We.hang,right:We.hang,feet:[{},{}],height:0,lean:0,twist:0,nod:0,tilt:0,crouch:0};if(e==="bow"){let l=me(0.16,0.73,t)*me(1.62,1.03,t);return{...s,left:Bn(We.hang,{...We.belly,w:[0.59,1.77,1.06]},n),right:Bn(We.hang,{...We.hang,w:[1.05,1.31,-0.39]},n),pitch:0.29*l,nod:0.29*l-0.09*i(1.65,0.21),crouch:0.059*l}}if(e==="pump"){let l=i(0.62,0.18)+0.81*i(1.24,0.18),c={...We.cheer,w:[1.11,1.76+0.73*l,0.69-0.38*l],d:[-0.12,1,0.25],s:0.01,c:0.83,t:0.46};return{...s,left:Bn(We.hang,c,n),right:Bn(We.hang,We.hips,n),tilt:0.14*n,lean:-0.093*l,twist:0.17*l,nod:0.08*n-0.19*l,crouch:0.062*(i(0.34,0.14)+i(0.95,0.15)),feet:[{y:0.084*l,r:0.1*l},{}]}}let r=(t-0.39)/0.74,o=Vu(0,4*r*(1-r)),a=i(1.22,0.115);return{...s,left:Bn(We.hang,{...We.up,w:[1.12,2.61,0.28]},o),right:Bn(We.hang,{...We.up,w:[1.55,1.93,0.17],d:[1,0.26,0.1]},o),feet:[{z:0.51*o,r:-0.77*o,y:0.33*o},{z:-0.32*o,r:0.49*o,y:0.03*o}],height:0.63*o,crouch:0.09*(i(0.27,0.13)+a),lean:-0.145*o,tilt:0.2*o,nod:0.14*a-0.07*o,twist:-0.24*o}}var Xm=`
float bandAt(float d, float halfWidth) {
  float a = max(.0004, .55*fwidth(d));
  return 1.-smoothstep(halfWidth-a,halfWidth+a,abs(d));
}
float stitchLine(float d,float along) {
  float fade = 1.-smoothstep(.006,.022,fwidth(along));
  return bandAt(d,.0032)*mix(.38,smoothstep(-.62,-.24,cos(along*248.)),fade);
}
float segment(vec2 p,vec2 a,vec2 b) {
  vec2 v=b-a;
  return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
}
vec3 wovenLabel(vec2 p, vec3 base) {
  vec2 q=abs(p)-vec2(.082,.06);
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.012;
  float aa=clamp(fwidth(d),.001,.018);
  float bolt=min(segment(p,vec2(.037,.05),vec2(-.038,0.)),min(segment(p,vec2(-.038,0.),vec2(.038,0.)),segment(p,vec2(.038,0.),vec2(-.037,-.05))));
  vec3 tag=mix(vec3(.009,.017,.048),vec3(1.,.58,.018),bandAt(bolt,.011));
  tag+=bandAt(d+.008,.002)*.082;
  return mix(base,tag,1.-smoothstep(-aa,aa,d));
}`,qm={pocket:`
    float drop=clamp((1.68-vO.y)/.43,0.,1.);
    float side=.335+.035*drop+.215*pow(smoothstep(.42,.92,drop),1.3)-abs(vO.x);
    float hem=.215-abs(vO.y-1.465);
    float threadMask=stitchLine(hem-.033,vO.x)+stitchLine(side-.042,vO.y+side*.24);
    diffuseColor.rgb*=1.-.25*bandAt(min(hem,side)-.044,.012);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.85,.69),.70*threadMask);
    diffuseColor.rgb=wovenLabel(vO.xy-vec2(0.,1.405),diffuseColor.rgb);`,rib:`
    float cuff=dot(vec2(abs(vO.x)-.64,vO.y-1.95),vec2(.3304,-.9439));
    diffuseColor.rgb*=1.-.36*bandAt(abs(cuff-1.055)-.044,.006);`,hoodie:`
    float waist=atan(vO.x,vO.z);
    diffuseColor.rgb*=1.-.32*bandAt(vO.y-1.225,.006)+.20*stitchLine(vO.y-1.208,waist*.75);`,shoe:`
    vec2 local=mat2(.9759,.2182,-.2182,.9759)*vec2(abs(vO.x)-.37,vO.z-.14);
    float toe=local.y-.30+1.30*local.x*local.x;
    float heel=-(local.y+.19)+.35*(vO.y-.20);
    float upper=smoothstep(.165,.205,vO.y);
    float seam=stitchLine(toe-.018,local.x)*upper+stitchLine(heel-.016,vO.y+local.x)*upper;
    float perforation=length(mod(local+vec2(.035,0.),.034)-.017);
    float holes=bandAt(perforation,.006)*step(.181,vO.y)*(1.-smoothstep(.068,.104,length(local-vec2(-.035,.336))));
    diffuseColor.rgb*=1.-.4*seam-.64*holes;
    if(vO.y>.414 && local.y>-.01)diffuseColor.rgb=wovenLabel(vec2(local.x+.01,vO.y-.469)*vec2(1.32,1.95),diffuseColor.rgb);`,sole:`
    float v=.9759*(vO.z-.14)+.2182*(abs(vO.x)-.37);
    float h=vO.y-.05*pow(smoothstep(.28,.55,v),2.);
    diffuseColor.rgb*=1.-.38*bandAt(h-.101,.006)-.25*bandAt(h-.142,.004);
    diffuseColor.rgb*=1.-.27*stitchLine(h-.122,v+abs(vO.x));`};async function Wu(e,t={}){let n=Math.min(innerWidth,innerHeight)<600,i=new yu({canvas:e,antialias:!0,alpha:!!t.clear,preserveDrawingBuffer:!!t.keep});i.setPixelRatio(Math.min(devicePixelRatio,2)),i.shadowMap.enabled=!0,i.shadowMap.type=rl,i.toneMapping=Fo,i.toneMappingExposure=1.02;let s=new Hr;if(!t.clear)s.background=new Me("#c98f1c");s.environment=new Yr(i).fromScene(new Hu,0.04).texture,s.environmentIntensity=0.36;let r=new vn(24,1,0.1,60);r.position.set(-4.6,2.55,10.9);let o=t.controls?new ku(r,e):{target:new I,update(){r.lookAt(this.target)}};o.target.set(0,2.08,0),o.enableDamping=!0,o.enablePan=!1,o.minDistance=3.5,o.maxDistance=14,o.maxPolarAngle=1.62,o.update(),s.add(new Nl("#fff6e0","#a86f14",0.5));let a=new Ns("#fff1dc",2.7);if(a.position.set(2.6,6.5,6.5),a.castShadow=!0,a.shadow.mapSize.setScalar(t.clear?1024:2048),a.shadow.radius=5,a.shadow.bias=-0.0006,a.shadow.normalBias=0.025,Object.assign(a.shadow.camera,{left:-2.6,right:2.6,top:3.2,bottom:-2.4,near:1,far:18}),a.target.position.set(0,1.5,0),s.add(a,a.target),t.clear)a.position.set(1,8.5,4.2);let l=new Ns("#dff1ff",2);l.position.set(-4,4,-5),s.add(l);let c=new Ns("#ffe3b0",0.7);c.position.set(-5,2,4),s.add(c);let h=new nt(new ea(30,48),new Cl({color:t.clear?"#000000":"#4a2c00",opacity:0.34}));if(h.rotation.x=-Math.PI/2,h.receiveShadow=!0,s.add(h),t.clear){let L=document.createElement("canvas");L.width=L.height=128;let X=L.getContext("2d"),j=X.createRadialGradient(64,64,0,64,64,64);j.addColorStop(0,"#0009"),j.addColorStop(0.45,"#0005"),j.addColorStop(1,"#0000"),X.fillStyle=j,X.fillRect(0,0,128,128),h.geometry=new ir(2.9,1.7),h.material=new Xn({map:new wl(L),transparent:!0,depthWrite:!1,toneMapped:!1}),h.position.y=0.004,h.receiveShadow=!1}function u(){let X=new Uint8Array(262144),j=new Float32Array(65536),te=9,Se=()=>(te=te*16807%2147483647)/2147483647;for(let Fe=0;Fe<9000;Fe++){let lt=Se()*256,Dt=Se()*256,St=Se()*6.28,$t=3+Se()*6;for(let cn=0;cn<$t;cn++)j[((Dt+Math.sin(St)*cn+256)%256|0)*256+((lt+Math.cos(St)*cn+256)%256|0)]+=0.5}let Ze=(Fe,lt)=>Math.min(2,j[(lt+256)%256*256+(Fe+256)%256]);for(let Fe=0;Fe<256;Fe++)for(let lt=0;lt<256;lt++)X.set([128+40*(Ze(lt+1,Fe)-Ze(lt-1,Fe)),128+40*(Ze(lt,Fe+1)-Ze(lt,Fe-1)),90+70*Ze(lt,Fe),255],(Fe*256+lt)*4);let ve=new os(X,256,256);return ve.wrapS=ve.wrapT=Di,ve.magFilter=un,ve.minFilter=yi,ve.generateMipmaps=!0,ve.anisotropy=8,ve.needsUpdate=!0,ve}let d=new Su,f=()=>[new I,new I],_=u(),x={uCage:{value:d.map},uBend:{value:[0,0]},uIn:{value:[0,0]},uPA:{value:[new I,new I]},uPB:{value:[new I,new I]},uFlop:{value:0},uRaise:{value:[0,0]},uSagU:{value:f()},uSagF:{value:f()}},p=`vec3 drape(vec3 p, vec3 n) {
    float th = atan(p.x, p.z); vec4 d = texture2D(uCage, vec2(th / 6.28318 + .5 + .0125, (2.12 - p.y) / 1.06 * (10. / 11.) + .5 / 11.));
    float on = smoothstep(2.2, 2.0, p.y), low = smoothstep(1.24, 1.30, p.y), k = max(d.w, .20 * exp(-pow((p.y - 1.36) / .10, 2.))) * on * low;
    float wave = sin(p.y * 47. + 2.3 * sin(th * 2. + 1.) + 1.1 * sin(th * 5.)), cross_ = sin(p.y * 29. + th * 7.);
        vec2 r = vec2(.60 - abs(p.x), 1.93 - p.y); float l = length(r), an = atan(r.x, r.y), up = p.x > 0. ? uRaise[0] : uRaise[1];   // creases fan out from the armpit
    float fan = sin(an * 10. + 2. * sin(l * 5.) + (p.z > 0. ? 0. : 1.4)) * smoothstep(.10, .26, l) * smoothstep(.85, .30, l) * (.011 + .020 * up);
    return p + d.xyz * on + n * fan * on + n * k * (.022 + .034 * wave + .014 * cross_); }`,g={hoodie:p+"vec3 wear(vec3 p, vec3 n) { return drape(p, n); }",pocket:p+`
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
    return p + sag * (.35 + .65 * max(0., dot(n, normalize(sag + 1e-5)))) + n * (fold * inner * (.012 + .040 * rows) + fold * (1. - inner) * .02 + under * .016 * sin(a * 40. + 1.4 * sin(th * 3.))); }`};function v(L,X,j,te){return L.onBeforeCompile=(Se)=>{Object.assign(Se.uniforms,x,{uG:{value:_}}),Se.vertexShader=Se.vertexShader.replace("#include <common>",`#include <common>
        varying vec3 vO, vON; ${te==="hood"?"attribute vec3 aRest;":""} uniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${g[te]||""}`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        ${g[te]?`vec3 worn = wear(position, normal); { vec3 tA = normalize(cross(normal, abs(normal.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), tB = cross(normal, tA); float e = .008;
          vec3 nn = cross(wear(position + tA * e, normal) - worn, wear(position + tB * e, normal) - worn); objectNormal = normalize(nn) * sign(dot(nn, cross(tA, tB)) + 1e-9) * sign(dot(cross(tA, tB), normal)); }`:""}`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vO = ${te==="hood"?"aRest":"position"}; vON = ${te==="hood"?"normalize(aRest - vec3(0., 2.2, 0.))":"normal"}; ${g[te]?"transformed = worn;":""}`),Se.fragmentShader=Se.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vO, vON; uniform sampler2D uG;
`+Xm).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(4.)); k /= k.x + k.y + k.z; vec3 gp = vO * ${X.toFixed(2)};
        vec3 gx = texture2D(uG, gp.zy).xyz, gy = texture2D(uG, gp.xz).xyz, gz = texture2D(uG, gp.xy).xyz, gg = gx * k.x + gy * k.y + gz * k.z;
        normal = normalize(normal + vec3(gg.xy - .5, 0.) * ${j.toFixed(2)}); diffuseColor.rgb *= .86 + .27 * gg.z; ${qm[te]||""}`)},L.customProgramCacheKey=()=>"fabric"+te+X+j,L}function b(L){return L.onBeforeCompile=(X)=>{X.uniforms.uG={value:_},X.vertexShader=X.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vO, vON;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vO = position; vON = normal;`),X.fragmentShader=X.fragmentShader.replace("#include <common>",`#include <common>
      varying vec3 vO, vON; uniform sampler2D uG;
      vec3 weave(vec2 p) {   // xy: slope, z: height
        float a = (p.x + p.y * 1.35) * 400., b = (p.x * 1.2 - p.y) * 260., f = 1. - smoothstep(.8, 2.2, fwidth(a)), g = 1. - smoothstep(.8, 2.2, fwidth(b));
        return vec3(-cos(a) * f * vec2(.6, .8) + cos(b) * g * .35 * vec2(.77, -.64), sin(a) * f * .7 + sin(b) * g * .3); }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec3 k = pow(abs(normalize(vON)), vec3(6.)); k /= k.x + k.y + k.z;
        vec3 w = weave(vO.zy) * k.x + weave(vO.xz) * k.y + weave(vO.xy) * k.z, soft = texture2D(uG, vO.zy * 1.6).xyz * k.x + texture2D(uG, vO.xz * 1.6).xyz * k.y + texture2D(uG, vO.xy * 1.6).xyz * k.z;
        normal = normalize(normal + vec3(w.xy * .22 + (soft.xy - .5) * .45, 0.));
        diffuseColor.rgb *= (.90 + .20 * soft.z) * (1. + .22 * w.z);`)},L.customProgramCacheKey=()=>"twill",L}function S(L,X){if(!g[X])return;let j=new rr({depthPacking:Go});j.onBeforeCompile=(te)=>{Object.assign(te.uniforms,x),te.vertexShader=te.vertexShader.replace("#include <common>",`#include <common>
uniform sampler2D uCage; uniform float uBend[2], uRaise[2], uIn[2], uFlop; uniform vec3 uPA[2], uPB[2]; uniform vec3 uSagU[2], uSagF[2]; ${g[X]}`).replace("#include <begin_vertex>","vec3 transformed = wear(position, normal);")},j.customProgramCacheKey=()=>"shade"+X,L.customDepthMaterial=j}let E=(L,X)=>v(new Ot({name:L,vertexColors:!0,color:X?"#549c0c":"#62b410",roughness:0.92,sheen:0.3,sheenRoughness:0.5,sheenColor:"#b8f060",side:L==="hood"?xt:Pi}),2.4,L==="hood"?0.5:0.75,L),M=new Wt;s.add(M);let m=t.pack?await zp(t.pack):{model:(await new ur().loadAsync("bird.glb")).scene,fur:"fur.bin",feathers:"feathers.bin",rig:await(await fetch("rig.json")).json()},y=m.model,R=m.rig;M.add(y);let C={},A={};y.traverse((L)=>{if(L.isBone)C[L.name]=L,L.home=L.position.clone(),L.homeQ=L.quaternion.clone();if(!L.isMesh)return;L.castShadow=L.receiveShadow=!0,L.frustumCulled=!1;let X=L.material,j=X.name;A[j]=L;let te=(Se)=>(L.material=new Ot({name:j,color:X.color,vertexColors:!0,roughness:X.roughness,...Se}),L.material);if(j==="hoodie"||j==="pocket"||j==="sleeve"||j==="rib")L.material=E(j,j==="rib"),S(L,j);if(j==="shorts")b(te({color:"#45464c",roughness:0.94,sheen:0.25,sheenRoughness:0.6,sheenColor:"#8a8d98"}));if(j==="metal")te({color:"#c9ccd2",metalness:1,roughness:0.26});if(j==="thread")te({color:"#63646b",roughness:0.85});if(j==="white")v(te({color:"#f6f6f3",roughness:0.52,clearcoat:0.15}),2.2,0.24,"shoe");if(j==="sole")v(te({color:"#f1f1ee",roughness:0.72}),1.8,0.26,"sole");if(j==="lace")v(te({color:"#fff",roughness:0.9,sheen:0.32,sheenColor:"#fafafa"}),2.8,0.76,"lace");if(j==="skin")te({color:"#0d6dbe",roughness:1});if(j==="mouth")te({color:"#5a1019",roughness:0.5,vertexColors:!1});if(j==="tongue")te({color:"#f0647a",roughness:0.45,clearcoat:0.2,vertexColors:!1});if(["eye","iris","pupil","stripe","lid"].includes(j))L.visible=!1;if(j==="lid")te({color:"#1787cf",roughness:0.7,sheen:0.25,sheenColor:"#4ab8ff"});if(j==="feather")te({color:"#1fa4f5",roughness:0.6,sheen:0.25,sheenColor:"#5cc4ff",side:xt});if(j==="beak")te({color:"#ff7a10",roughness:0.34,clearcoat:0.35,clearcoatRoughness:0.3});if(j==="eye")te({color:"#fff6e8",emissive:"#4a463e",emissiveIntensity:0.5,roughness:0.12,clearcoat:1});if(j==="frame")te({color:"#08080b",roughness:0.16,clearcoat:1,clearcoatRoughness:0.04,envMapIntensity:1.6});if(j==="lens")L.material=new Ot({name:j,color:"#0d1a22",transparent:!0,opacity:0.13,roughness:0.04,clearcoat:1,envMapIntensity:1.8,depthWrite:!1}),L.castShadow=!1});let F=0.19,N=0.12;C.root.position.y+=F;for(let L of["footL","footR"])C[L].home.y-=F;C.head.position.y+=N,C.head.home.y+=N;let D=await Zp(m.fur,A.skin);if(M.add(D),n)D.geometry.instanceCount=12000,D.u.uWide.value=0.007;let G=await Kp(m.feathers,D.u,n);if(M.add(G),A.feather)A.feather.visible=!1;let B=new Au(D.u,C);M.add(B.group,B.brows.mesh),A.skin.material.onBeforeCompile=(L)=>{L.uniforms.uFace=D.u.uFace,L.uniforms.uPuff=D.u.uPuff,L.uniforms.uJaw=D.u.uJaw,L.vertexShader=L.vertexShader.replace("#include <common>",`#include <common>
`+eo).replace("#include <begin_vertex>","vec3 transformed = act(position); vGape = mouth(position);").replace("#include <common>",`#include <common>
varying float vGape;`),L.fragmentShader=L.fragmentShader.replace("#include <common>",`#include <common>
varying float vGape;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .006, .011), smoothstep(.3, .7, vGape));`)},A.beak.material.onBeforeCompile=(L)=>{Object.assign(L.uniforms,B.beak),L.vertexShader=L.vertexShader.replace("#include <common>",`#include <common>
uniform float uSmile;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  float cn = smoothstep(.05, .15, abs(position.x)) * smoothstep(.82, .62, position.z) * smoothstep(.12, .0, abs(position.y - 2.46)); transformed.y += uSmile * .045 * cn; transformed.x += sign(position.x) * max(0., uSmile) * .030 * cn;`)};let O=new bu(E("hood"));M.add(O.mesh);let Z=[1,-1].map((L)=>new wu(L,R.front,new Ot({color:"#4f940b",roughness:0.9}),new Ot({color:"#f4f4f1",roughness:0.4})));Z.forEach((L)=>{M.add(L.group),L.bulge=(X,j)=>{let te=0;for(let Se=0;Se<2;Se++){let Ze=x.uPA.value[Se],ve=x.uPB.value[Se],Fe=ve.x-Ze.x,lt=ve.y-Ze.y,Dt=It.clamp(((X-Ze.x)*Fe+(j-Ze.y)*lt)/(Fe*Fe+lt*lt+0.00001),0,1),St=Math.max(0,Math.hypot(X-Ze.x-Fe*Dt,(j-Ze.y-lt*Dt)*0.85)-0.085);te+=(Math.max(0,Ze.z+(ve.z-Ze.z)*Dt+0.135-L.flat(X,j))*Math.exp(-St*St/0.03)*x.uIn.value[Se])**3}return(L.side>0?0.034*me(1.7,1.8,j):0)+Math.cbrt(te)*Math.sin(1.5708*It.clamp((0.212-Math.abs(j-1.465))/0.1,0,1))}});let V=[new ec(C,"L","pocket"),new ec(C,"R","pocket")];V.forEach((L)=>L.lift=F);let re=(L)=>new I(...L),Y=([L,X,j,te,Se],Ze,ve,Fe,lt)=>{let Dt=[0,0.34,0.67,1].map((St)=>L.map(($t,cn)=>$t+(X[cn]-$t)*St+te[cn]*4*St*(1-St)));return{plume:new Tu(null,Dt,ve,Fe),where:Ze,face:re(Se).normalize(),wide:j,blunt:0.42,seed:Math.random(),lean:Math.sign(X[0]-L[0])||1,base:lt[0],tip:lt[1],pts:Dt.map(re),nrm:re(Se)}},Q=["#0f9cf2","#35c4ff"],ee=["#0a83e4","#1badfb"],H=[0.05,0.02,0.01],he=[0.046,0.022,0.013],de=[[[0,3.36,-0.01],[0.05,4.06,-0.1],0.078,[0.05,0.02,-0.03],[0.1,0.1,1]],[[-0.04,3.37,0],[-0.17,4,-0.06],0.082,[-0.04,0.06,0],[0,0.1,1]],[[-0.08,3.35,0.02],[-0.37,3.82,-0.02],0.074,[-0.03,0.07,0],[0.1,0.2,1]],[[-0.1,3.32,0.03],[-0.47,3.52,0.02],0.058,[0,0.06,0],[0.1,0.4,1]],[[0.04,3.35,-0.05],[0.16,3.78,-0.2],0.062,[0.04,0.04,-0.02],[0.1,0.1,1]]].map((L)=>Object.assign(Y(L,"head",H,1.5,Q),{blunt:0.34})),fe=[[-1.3,1.62,-0.96,0.12],[-1.44,1.38,-0.92,0.13],[-1.42,1.12,-0.9,0.13],[-1.24,0.9,-0.92,0.12],[-1,1.74,-1.14,0.115],[-1.02,1.3,-1.26,0.125],[-0.94,1,-1.18,0.115]].map(([L,X,j,te],Se)=>Y([[-0.36+0.02*Se,1.03+0.01*Se,-0.58],[L,X,j],te,[-0.03,0.08,-0.03],[-0.5,0.8,0.35]],"spine",he,1.4,ee)).concat([[-0.86,1.38,-0.92],[-0.9,1.16,-0.88],[-0.72,1.28,-1.02]].map(([L,X,j],te)=>Y([[-0.4,1.05,-0.57+0.02*te],[L,X,j],0.095,[0,0.07,0],[-0.5,0.8,0.4]],"spine",H,1,Q))),pe=V.map((L,X)=>{let j=[];for(let te=0;te<8;te++){let Se=te/7;j.push({u:Se,len:0.74-0.34*Se**1.6-0.06*(te===0),wide:0.082,off:te%2?0.006:-0.002,from:0.16-0.26*Se,side:-0.045+0.13*Se,col:ee})}for(let te of[1,-1])for(let Se=0;Se<7;Se++){let Ze=Se/6;j.push({u:Ze,len:0.36-0.11*Ze,wide:0.068,off:te*(0.04+0.004*(Se%2)),from:0.1-0.22*Ze,side:-0.045+0.11*Ze,col:Q})}return{arm:L,open:0,vel:0,fan:j.map((te)=>Object.assign(Y([[0,0,0],[0,-te.len,0],te.wide,[0,0,0],[0,0,1]],"hand"+X,[0.16,0.085,0.055],1.1,te.col),{f:te,blunt:0.6}))}}),Ge=new ma([...de,...fe,...pe.flatMap((L)=>L.fan)]);M.add(Ge.mesh);let xe=Ge.list.map((L)=>[L.plume,L]),Ne=[new Ee,new Ee],je=new I(1,1,1),ze=new I,Qe=new I,Yt=new I;function Ht(L){pe.forEach((X,j)=>{let te=X.arm,Se=ue==="hoodUp"||ue==="hoodDown",Ze=ue==="clap",ve=(1-te.tuck)*(Se?0.22:Ze?0.55:!ue&&Je[qt]?.arms?Je[qt].arms[2]:1);X.vel+=((ve-X.open)*120-X.vel*14)*L,X.open=It.clamp(X.open+X.vel*L,0,1.15);let Fe=X.open;C[j?"haR":"haL"].matrixWorld.decompose(ze,ie,Qe),Ne[j].compose(ze,ie,je);let{d0:Dt,p0:St}=te,$t=Yt.crossVectors(Dt,St).multiplyScalar(te.k);for(let cn of X.fan){let Qn=cn.f,Mt=(-0.26+1.42*Qn.u)*Fe*(Qn.off>0.03||Qn.off<-0.03?0.92:1)+0.05*(1-Fe),ct=Qn.len*(0.24+0.76*Math.min(1,Fe*1.15)),mr=cn.plume.rest,kn=Math.cos(Mt),xo=Math.sin(Mt);for(let bn=0;bn<4;bn++){let fi=[0,0.34,0.67,1][bn],gr=0.1*ct*fi*fi*Fe;mr[bn].copy(Dt).multiplyScalar(Qn.from*(0.5+0.5*Fe)+0.06+ct*fi*kn-gr*xo).addScaledVector($t,Qn.side*(0.4+0.6*Fe)+ct*fi*xo+gr*kn).addScaledVector(St,Qn.off+0.07*ct*fi*fi)}cn.plume.measure(),cn.face.copy(St),cn.grow=0.55+0.45*Math.min(1,Fe)}for(let[cn,[Qn]]of te.f.entries())Qn.scale.setScalar(1-(cn===3?0.85:0.62)*me(0.15,0.8,Fe))})}function Ln(){let L=me(0.35,0.9,O.s),X=k(-B.now.crest)*(1-L),j=k(B.now.crest)*(1-me(0.2,0.6,O.s));xe.forEach(([te,Se])=>{let Ze=Se.where==="head"?W:Se.where==="spine"?J:Ne[+Se.where[4]];if(te.p.forEach((ve,Fe)=>Se.pts[Fe].copy(ve.p)),Se.nrm.copy(Se.face).transformDirection(Ze),Se.where==="head"&&L)Se.pts.forEach((ve,Fe)=>ve.lerp(ze.copy(te.rest[0]).add(Qe.set(te.rest[3].x*0.18*Fe,-0.02-0.035*Fe*Fe,-0.13*Fe)).applyMatrix4(Ze),L));if(Se.where==="head"&&X>0.01){let ve=Math.hypot(te.rest[3].x*3,0.5),Fe=te.rest[3].x*3/ve,lt=0.5/ve;Se.pts.forEach((Dt,St)=>{if(!St)return;let $t=[0,0.07,0.24,0.37][St],cn=[0,0.19,0.21,0.05][St];Dt.lerp(ze.copy(te.rest[0]).add(Qe.set(Fe*$t,cn,lt*$t)).applyMatrix4(Ze),X*0.92)}),Se.nrm.lerp(ze.set(Fe*0.5,1,lt*0.5).normalize().transformDirection(Ze),X).normalize()}if(Se.where==="head"&&j>0.01)Se.pts.forEach((ve,Fe)=>ve.add(ze.set((te.rest[Fe].x+0.06)*0.35,0.05*Fe/3,0.05*Fe/3).multiplyScalar(j).transformDirection(Ze).multiplyScalar(j*Math.hypot((te.rest[Fe].x+0.06)*0.35,0.07*Fe/3))))}),Ge.draw(Oe),B.draw(W,Oe)}class Ut{constructor(L,X,j){Object.assign(this,{k:L,c:X,max:j,x:null,v:new I,out:new I})}step(L,X){if(!this.x)this.x=L.clone();let j=Math.max(1,Math.ceil(X/0.008)),te=X/j;for(let Se=0;Se<j;Se++)this.v.addScaledVector(this.out.copy(L).sub(this.x),this.k*te).multiplyScalar(Math.exp(-this.c*te)),this.x.addScaledVector(this.v,te);return this.out.copy(this.x).sub(L).clampLength(0,this.max)}}let Jt=new Ut(300,20,0.12),rn=new Ut(280,18,0.6),Qt=V.map(()=>new Ut(260,20,0.06)),Vt=new Ut(240,19,0.2),k=(L)=>Math.min(1,Math.max(0,L)),qt="cool",yt="cool",en=0,ae=(L,X,j=0)=>Math.sin(L*X+j),Tt=(L,X,j,te)=>({...L,w:[L.w[0]+X,L.w[1]+j,L.w[2]+te]}),Je={proud:{arms:[()=>We.hips,()=>We.hips,0.18],move:(L)=>({pitch:-0.055,hx:-0.11,hz:0.08,lean:-0.037,sq:0.015})},oops:{arms:[()=>We.belly,()=>We.cheeks,0.19],move:(L)=>({hx:0.11,hz:-0.16,lean:0.05,sq:-0.044,pitch:0.056+0.05*Math.exp(-L*3)*ae(L,12)})},wry:{arms:[1,-1].map((L)=>(X)=>({...We.dance,w:[1.19,1.72+0.17*L+0.15*Math.exp(-((X-0.78)**2)/0.09),0.57],d:[0.72,0.34,0.54],p:[-0.18,1,-0.04],c:0.09})).concat(0.68),move:(L)=>({hz:0.15,hx:-0.04,lean:0.036,sq:0.017*ae(L,4)})},happy:{arms:[(L)=>Tt(We.cheer,0.05*ae(L,9),0.1*Math.abs(ae(L,6)),0),(L)=>Tt(We.cheer,0.05*ae(L,9),0.1*Math.abs(ae(L,6)),0),1],move:(L)=>({sq:0.035*Math.abs(ae(L,6))-0.02,y:0.06*Math.max(0,ae(L,12,-1.57))*me(3,2.2,L%5),hz:0.09*ae(L,3),hx:-0.05,lean:0.03*ae(L,3)})},laugh:{arms:[(L)=>Tt(We.belly,0,0.012*ae(L,15),0),(L)=>Tt(We.belly,0.02,-0.1+0.012*ae(L,15),0.02),0.12],move:(L)=>{let X=0.55+0.45*ae(L,1.7);return{sq:0.013*ae(L,15)*X,pitch:-0.05+0.1*ae(L,1.7),hx:-0.1+0.16*ae(L,1.7)+0.03*ae(L,15)*X,hz:0.06*ae(L,2.3)}},face:(L)=>({jaw:0.62+0.2*ae(L,15)})},wow:{arms:[()=>We.cheeks,()=>We.cheeks,0.35],move:(L)=>({y:L<0.42?0.7*(L/0.42)*(1-L/0.42):0,sq:-0.07*Math.exp(-Math.max(0,L-0.42)*7)*me(0.4,0.46,L),pitch:-0.07,hx:-0.06,hz:0.02*ae(L,2)}),face:(L)=>({jaw:0.6+0.04*ae(L,2.5)})},think:{arms:[()=>We.across,(L)=>Tt(We.chin,0,0.02*ae(L,4),0),0.04],move:(L)=>({hz:-0.13+0.03*ae(L,0.9),hx:-0.05,lean:0.02,fr:0.05*Math.max(0,ae(L,7))*me(-0.2,0.3,ae(L,0.8))})},sad:{arms:[()=>We.droop,()=>We.droop,0.3],move:(L)=>{let X=Math.max(0,ae(L,1.4))**3;return{sq:-0.045+0.035*X,pitch:0.06-0.04*X,hx:0.24-0.1*X,hz:0.05*ae(L,0.7),lean:0.02*ae(L,0.5)}}},angry:{arms:[()=>We.hips,()=>We.hips,0.1],move:(L)=>({pitch:0.07,hx:0.1,hz:0.008*ae(L,41),sq:0.015+0.008*ae(L,9),fl:0.07*Math.max(0,ae(L,8.5)),lean:-0.02})},wink:{move:(L)=>({hz:0.15*me(0,0.25,L),hx:0.02,lean:-0.04*me(0,0.25,L),sq:0.03*Math.exp(-L*5)*ae(L,18)}),face:(L)=>L%3.4<1.5?{}:{R:{up:0.58,low:-0.28,raise:0.6,cheek:0.6}}},sleepy:{move:(L)=>{let X=L%5,j=me(0.3,3.6,X)*me(4.05,3.85,X);return{hx:0.05+0.36*j,hz:0.12*j,pitch:0.05*j,sq:-0.02*j+0.02*ae(L,1.6)}},face:(L)=>{let X=L%5,j=me(3.8,3.95,X)*me(5,4.4,X);return{up:-0.1-0.26*me(0.3,2.2,X)+0.95*j,low:-0.44-0.1*j,raise:-0.1+0.9*j}}}},it={bow:"wry",pump:"proud",leap:"happy",dance:"grin",clap:"happy",wave:"grin",jump:"wow",spin:"grin"};function _n(L){qt=Zl[L]?L:"cool",en=Nn,B.blinkAt=Nn+(L==="wow"?3:1.6),B.next=0,ue=null,Ie()}let P=new I(0,2.86,0.5),w={you:[0,0],at:[0,0],close:!1},q=new Te,ce=-9;function oe(L,X){X.applyMatrix4(Oe).sub(P),X.applyAxisAngle(new I(0,1,0),0),L[0]=Math.atan2(X.x,X.z),L[1]=Math.atan2(X.y,Math.hypot(X.x,X.z))}let ue=null,be=0,ne=0,se=!1,ge=!1,Be=new I,U=new I,ie=new wt,le=new wt,_e=new si,Pe=(L)=>{if(ue==="hoodUp")ge=!0;if(ue==="hoodDown")ge=!1;if(L==="hands")se=!se,ue=null;else ue=L==="hood"?ge?"hoodDown":"hoodUp":L,be=Nn;Ie()},Ie=()=>t.changed?.({mood:qt,action:ue,out:se,up:ue==="hoodUp"||ge&&ue!=="hoodDown"}),Ce=[{name:"Ours",parts:["white","lace","sole"].map((L)=>A[L]).filter(Boolean)}],ye=0;Ce[0].floor=go(Ce[0]);let at={part_blade_blinn31SG:"#1f8fe6",part_blinn7SG:"#1f8fe6",part_blinn1SG:"#f4f4f1",part_blinn6SG:"#d5dbe2"},Xe={upper:"#f7f7f4",straps:"#2aa9f5",laces:"#ffffff",sole:"#f1f1ee"},Re=Object.fromEntries(Object.entries(Xe).map(([L,X])=>[L,{value:new Me(X)}]));function ut(L){let X=new Ot({map:L,vertexColors:!0,roughness:0.62,clearcoat:0.12,clearcoatRoughness:0.5,side:xt});return L.anisotropy=8,L.colorSpace=ss,X.onBeforeCompile=(j)=>{Object.assign(j.uniforms,{dU:Re.upper,dS:Re.straps,dL:Re.laces,dO:Re.sole}),j.vertexShader=j.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vQ;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vQ = position;`),j.fragmentShader=j.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vQ; uniform vec3 dU, dS, dL, dO;`).replace("#include <map_fragment>","").replace("#include <color_fragment>",`
      vec3 k = smoothstep(.35, .65, vColor.rgb); vec3 part = mix(mix(mix(dU, dO, k.r), dL, k.b), dS, k.g); float d = texture2D(map, vMapUv).r / .8;
      float r = (vQ.y * 1.2 + vQ.z) * 260., rib = sin(r) * (1. - smoothstep(1., 2.6, fwidth(r)));   // woven ribs on the straps
      diffuseColor.rgb = part * mix(1., d, .85) * (1. + k.g * .13 * rib);`)},X}async function tn(L,X){let j=await new ur().loadAsync(X),te=A.hoodie.skeleton,Se=[],Ze=[];j.scene.updateMatrixWorld(!0),j.scene.traverse((ve)=>{if(ve.isMesh)Ze.push(ve)});for(let ve of Ze){let Fe=ve;while(Fe&&!/^shoe[LR]/.test(Fe.name))Fe=Fe.parent;let lt=Fe.name.startsWith("shoeL")?"footL":"footR",Dt=te.boneInverses[te.bones.findIndex(($t)=>$t.name===lt)],St=ve.material.map;ve.material=ve.material.name==="clean"?ut(St):new Ot({map:St,vertexColors:!!ve.geometry.attributes.color,color:St?"#ffffff":at[ve.material.name]||"#fafaf7",roughness:St?0.7:0.5,clearcoat:St?0:0.15,side:xt}),ve.castShadow=ve.receiveShadow=!0,ve.frustumCulled=!1,new Ee().multiplyMatrices(Dt,ve.matrixWorld).decompose(ve.position,ve.quaternion,ve.scale),C[lt].add(ve),Se.push(ve)}return{name:L,parts:Se}}function Dn(L){ye=L,Ce[L].floor??=go(Ce[L]),Ce.forEach((X,j)=>X.parts.forEach((te)=>te.visible=j===L))}async function fo(L,X){Ce.push(await tn(L,X)),Dn(Ce.length-1)}function rc(L,X){Xe[L]=X,Re[L].value.set(X);let j={upper:"white",laces:"lace",sole:"sole"}[L];if(j)A[j].material.color.set(X)}let zs=[{name:"Ours",parts:[A.frame,A.lens]}],va=0,Ti={shield:"Shield",angular:"Angular",slim:"Slim",browline:"Browline",square:"Square",hexgold:"Hexagon gold",hexsteel:"Hexagon steel",keyhole:"Keyhole",cateye:"Cat-eye",flattop:"Flat top",roundwire:"Round wire",roundblack:"Round black"},pr={Lente:["#ff5a3c","#3a0d08"],Lente2:["#5be04a","#0c3a10"],LenteGafas:["#2a2f36","#8b929a"]};function Ma(L,[X,j]){let te=L.geometry,Se=te.attributes.position,Ze=new Float32Array(Se.count*3),ve=new Me(X),Fe=new Me(j),lt=new Me;te.computeBoundingBox();let{min:Dt,max:St}=te.boundingBox;for(let $t=0;$t<Se.count;$t++)lt.lerpColors(Fe,ve,(Se.getY($t)-Dt.y)/(St.y-Dt.y)).toArray(Ze,$t*3);return te.setAttribute("color",new mt(Ze,3)),new Ot({vertexColors:!0,transparent:!0,opacity:0.72,roughness:0.05,clearcoat:1,envMapIntensity:1.6,depthWrite:!1,side:xt})}async function Sa(L){let X=await new ur().loadAsync(L),j=A.hoodie.skeleton,te=j.boneInverses[j.bones.findIndex((ve)=>ve.name==="head")],Se=[],Ze={};X.scene.updateMatrixWorld(!0),X.scene.traverse((ve)=>{if(ve.isMesh)Se.push(ve)});for(let ve of Se){let Fe=ve;while(Fe&&!Fe.name.startsWith("glasses_"))Fe=Fe.parent;let lt=Fe.name.slice(8),Dt=ve.material,St=Ze[lt]||=[];if(new Ee().multiplyMatrices(te,ve.matrixWorld).decompose(ve.position,ve.quaternion,ve.scale),pr[Dt.name])ve.material=Ma(ve,pr[Dt.name]);else if(Dt.map){let $t=ve.clone();$t.material=Dt.clone(),Object.assign($t.material,{transparent:!1,alphaTest:0.9,depthWrite:!0,side:xt}),$t.castShadow=!0,C.head.add($t),St.push($t),Object.assign(Dt,{transparent:!0,depthWrite:!1,side:xt,envMapIntensity:1.5})}else ve.material=new Ot({color:Dt.name==="MarcoGafas"?"#d9a27c":"#08080b",metalness:Dt.name==="MarcoGafas"?0.7:0,roughness:0.2,clearcoat:1}),ve.castShadow=!0;C.head.add(ve),St.push(ve)}for(let ve in Ti)if(Ze[ve])zs.push({name:Ti[ve],parts:Ze[ve]})}function ks(L){va=L,zs.forEach((X,j)=>X.parts.forEach((te)=>te.visible=j===L))}let po=(L,X,j,te)=>C[L].quaternion.copy(C[L].homeQ).multiply(ie.setFromEuler(_e.set(X,j,te))),Nn=0,Wi=-9,ba=!1,Hs=!1,Jn=0,wa=0,mo=0,Ta=0;function go(L){let X=[],j=new I;for(let te of L.parts){let Se=te.geometry.attributes.position;te.updateMatrix();for(let Ze=0;Ze<Se.count;Ze++){if(j.fromBufferAttribute(Se,Ze),!te.isSkinnedMesh)j.applyMatrix4(te.matrix),j.y+=0.42;if(j.y<0.21)X.push([j.y,j.z])}}return xa(X.length?X:[[0,-0.36],[0.035,0.68]])}let T=2.02;function z(L){O.rim(T*L,J,W,Be).applyMatrix4(Oe),Be.x*=L;let X=O.s,j=[-0.42+0.3*X,0.8-0.22*X,-0.25+0.85*X],te=Math.hypot(...j),Se=0.3+0.1*X;return{w:[Be.x-j[0]/te*Se+0.05+0.07*X,Be.y-F-j[1]/te*Se,Be.z-j[2]/te*Se],d:j,p:[-1,-0.15,-0.25*(1-X)],e:[1,-0.15+0.2*X,0.25-0.5*X],c:0.5,s:0.06,t:0.6}}let J=new Ee,W=new Ee,K=new Ee,Ae=new Ee().makeTranslation(0,F,0),Oe=new Ee,we={},Le=new Ee,Ye=()=>{J.multiplyMatrices(C.spine.matrixWorld,we.spine),W.multiplyMatrices(C.head.matrixWorld,we.head),K.copy(M.matrixWorld).multiply(Ae),Oe.copy(M.matrixWorld).invert()};for(let L of["spine","head"]){let X=A.hoodie.skeleton;we[L]=X.boneInverses[X.bones.findIndex((j)=>j.name===L)]}function et(L,X){let j=0,te=Math.sin(L*1.9)*0.008,Se=Math.sin(L*0.8)*0.012,Ze=0,ve=Math.sin(L*0.55)*0.1,Fe=Math.sin(L*0.9)*0.015,lt=Math.sin(L*0.7)*0.02,Dt=0,St=0,$t=0,cn=0,Qn=0;if(ne=0,ue&&L-be>wi[ue]){if(ue==="hoodUp")ge=!0;if(ue==="hoodDown")ge=!1;ue=null,Ie()}let Mt=ue,ct=L-be,mr=Hs&&(!Mt||Mt==="wave"||Mt==="jump");if(Jn+=(+mr-Jn)*(1-Math.exp(-X*7)),Jn<0.001)Jn=0;if(Mt==="spin")Jn=0;if(mo=Jn*(t.facing?.()??0.74),Jn)wa+=X/Bm;let kn=km(wa),xo=Mt==="jump"?me(0.05,0.26,ct)*me(1.2,0.95,ct):0,bn=Jn*(1-xo),fi=null,gr=0,qi=!Mt&&!mr&&Je[qt],yo=L-en,ju=se||mr||!!(qi&&qi.arms);if(ju!==ba)ba=ju,Wi=L;let _r=se||Un?.state.Hoodie===!1?We.hang:We.pocket,Ju=L-Wi<0.4?We.exit:_r,ei=Ju,pi=Ju,Ei=1,oc=ge?1:0;if(Mt){let Rt=me(0,0.3,ct)*me(wi[Mt],wi[Mt]-0.4,ct),yn=(He)=>[[0.3,se?He:We.exit],[wi[Mt]-(se?0.3:0.74),He],[wi[Mt]-0.38,se?_r:We.exit],[99,_r]];if(Mt==="pump"||Mt==="bow"||Mt==="leap"){let He=Wm(Mt,ct);Se+=He.lean,St=He.twist,te-=He.crouch,j+=He.height,Ze+=He.pitch??0,lt+=He.tilt,Fe+=He.nod,fi=He.feet,ei=He.left,pi=He.right,Ei=1.95}if(Mt==="dance"){let He=Gm(ct);Se+=He.lean,Dt=He.sway,St=He.twist,te-=He.crouch,lt+=He.tilt,Fe+=He.nod,ve+=He.yaw,fi=He.feet,ei=ds(yn(He.left),ct),pi=ds(yn(He.right),ct),Ei=1.76}if(Mt==="jump"){let He=(ct-0.26)/0.6,Gs=ct-0.86;if(He<0)te-=0.095*Math.sin(ct/0.26*Math.PI/2);else if(He<1)j=2.64*He*(1-He),te-=0.095*me(0.16,0,He),Qn=0.45*Math.sin(He*Math.PI);else te-=0.1*Math.sin(Math.min(1,Gs/0.08)*Math.PI/2)*Math.exp(-Math.max(0,Gs-0.08)*7.5);Ze+=0.9*Math.max(0,-te-0.01);let an=me(0.14,0.44,ct)*me(1.09,0.79,ct),Ai={...We.up,w:[1.34,2.26,0.22],d:[0.65,0.81,0.1]},$i=se||Hs?We.hang:We.exit;ei=pi=Bn(ct>1.12?_r:$i,Ai,an),Ei=1.55,lt+=0.09*an,Fe-=0.12*an}if(Mt==="spin"){let He=Vm(ct);ne=He.yaw,ve+=He.head,St=He.twist,Se+=He.lean,lt+=He.tilt,te-=He.crouch,fi=He.feet,ei=ds(yn(He.left),ct),pi=ds(yn(He.right),ct),Ei=1.54}if(Mt==="wave"){let He=Math.sin(ct*13)*me(0.45,0.7,ct);ei=ds(yn({...We.up,w:[1.2+0.07*He,2.42,0.42],d:[0.12+0.55*He,1,0.08],c:0.04+0.06*He}),ct),lt+=Rt*0.1,ve+=Rt*0.12,Se-=Rt*0.05,Ei=1.15}if(Mt==="clap"){let He=Hm(ct);ei=ds(yn(He.left),ct),pi=ds(yn(He.right),ct),Ei=ct>0.46&&ct<2.42?3.55:1.5,Fe+=Rt*(0.045+0.054*He.impact),te-=Rt*0.031*He.impact,lt+=He.tilt*Rt,Ze+=Rt*0.025*He.impact}if(Mt==="hoodUp"||Mt==="hoodDown"){let He=Mt==="hoodUp",an=He?1.95:1.65;oc=He?me(0.95,an,ct):1-me(0.95,an,ct);let Ai=(g0)=>ds([[0.28,se?We.reach:We.exit],[0.5,We.reach],[an+(He?0.28:0.08),z(g0)],[wi[Mt]-(se?0.45:0.74),We.reach],[wi[Mt]-0.38,se?_r:We.exit],[99,_r]],ct);ei=Ai(1),pi=Ai(-1),Ei=ct>0.5&&ct<an+0.3?1.9:1.15;let $i=me(0.5,0.95,ct)*me(an+0.3,an,ct);Fe+=$i*(He?0.2:0.1)-(He?0.12*me(an-0.1,an+0.1,ct)*me(an+0.5,an+0.2,ct):0),te-=$i*0.02;let m0=He?me(an,an+0.1,ct)*me(an+0.3,an+0.16,ct):0;te-=m0*0.035,ve*=1-$i,lt*=1-$i}}if(qi){let Rt=qi.move?.(yo)??{},yn=me(0,0.3,yo);if(j+=Rt.y??0,te+=(Rt.sq??0)*yn,Ze+=(Rt.pitch??0)*yn,Se+=(Rt.lean??0)*yn,Fe+=(Rt.hx??0)*yn,ve*=1-0.6*yn,lt+=(Rt.hz??0)*yn,$t+=Rt.fl??0,cn+=Rt.fr??0,qi.arms&&L-Wi>=0.4)ei=qi.arms[0](yo),pi=qi.arms[1](yo)}if(bn)gr=bn*kn.bob,Dt+=bn*kn.sway,Se+=bn*kn.lean,St+=bn*kn.twist,Ze+=bn*0.052,Fe+=bn*(kn.nod-0.036),ve+=bn*(kn.yaw-0.16),lt+=bn*kn.tilt;if(mr&&Mt!=="jump"){let Rt=se?1:me(0.2,0.44,L-Ta);if(!Mt)ei=Bn(We.exit,kn.left,Rt);pi=Bn(We.exit,kn.right,Rt),Ei=1.94}if(oe(w.you,Be.copy(r.position)),w.close=L-ce<2.5&&Mt!=="spin",w.close)oe(w.at,Be.set(on.x,on.y,0.5).unproject(r).sub(r.position).normalize().multiplyScalar(r.position.distanceTo(o.target)*0.62).add(r.position));ve+=B.turned.x*(Mt?0.15:0.42),Fe-=B.turned.y*(Mt?0.1:0.32),q.set(ve+St*0.5,-Fe-Ze);let Qu=Mt==="spin"?ct>1.08&&ct<1.71?"wink":"grin":qt==="cool"||qt==="neutral"?it[Mt]??qt:qt;B.step(L,X,Qu,!Mt&&qi?.face?qi.face(yo):null,w,q),yt=Qu,V.forEach((Rt)=>Rt.stop=Mt==="clap"?zm:null),O.s=oc,D.u.uHood.value=me(0.2,0.8,oc);let ed=Math.min(0.1,Math.max(0,-te-0.008)*1.1);te=It.clamp(te,-0.01,0.014),M.position.y=j-ed+gr,M.rotation.y=ne+mo,C.spine.position.copy(C.spine.home),C.spine.position.x+=Dt,C.spine.scale.set(1-te*0.5,1+te,1-te*0.5),po("spine",Ze,St,-Se),C.head.scale.set(1/(1-te*0.5),1/(1+te),1/(1-te*0.5)),po("head",Fe,ve-St*0.5,lt+Se*0.5);for(let[Rt,yn]of["footL","footR"].entries()){let He=C[yn],Gs=kn.feet[Rt],an=Rt?cn:$t,Ai=fi?.[Rt],$i=an*0.86+Qn+Gs.r*bn+(Ai?.r??0);He.position.copy(He.home),He.position.x+=Ai?.x??0,He.position.z+=Gs.z*bn+xo*Jn*(Rt?-0.24:0.26)+(Ai?.z??0),He.position.y+=ed-gr+an+Gs.y*bn+(Ai?.y??0)+Ce[ye].floor($i),He.quaternion.copy(He.homeQ).multiply(ie.setFromEuler(_e.set($i,Ai?.yaw??0,0,"YXZ")))}U.set(Fe,ve+ne+mo,lt-Se),M.updateMatrixWorld(!0),Ye();let ac=Math.max(1,Math.ceil(X/Fs));for(let Rt=0;Rt<ac;Rt++)V[0].go(ei,X/ac,ei===We.pocket||ei===We.exit?1.5:Ei),V[1].go(pi,X/ac,pi===We.pocket||pi===We.exit?1.5:Ei);V.forEach((Rt,yn)=>Rt.solve(M,Le.multiplyMatrices(Oe,J),d.drift[yn]))}let _t=(L)=>L.applyQuaternion(le),ke=(L,X)=>C[L].getWorldPosition(X),rt=0,zt=new Ee,Ft=[0,0],Et=new I;function xn(L){if(M.updateMatrixWorld(!0),Ye(),M.getWorldQuaternion(le).invert(),Math.abs(U.y-(rn.lastYaw??U.y))>2){for(let j of[Jt,rn,Vt,...Qt])j.x=null,j.v.set(0,0,0);for(let j of[d,O,...Z,...xe.map(([te])=>te)])j.fresh=!0;rt=Fs}rn.lastYaw=U.y,D.u.uLin.value.copy(_t(Jt.step(ke("head",Be),L))).multiplyScalar(1.5),D.u.uAng.value.copy(rn.step(U,L)).multiplyScalar(0.42),V.forEach((j,te)=>{Ft[te]=x.uRaise.value[te]=me(1.5,2.5,j.now.w[1]),x.uBend.value[te]=j.bend,ke(te?"elR":"elL",Be);let Se=Qt[te].step(Be,L);for(let[Ze,ve,Fe]of[["sh",x.uSagU,0.055],["el",x.uSagF,0.075]])C[Ze+(te?"R":"L")].getWorldQuaternion(ie).invert(),Et.set(0,-Fe,0).addScaledVector(Se,0.9).applyQuaternion(ie),Et.addScaledVector(j.d0,-Et.dot(j.d0)),ve.value[te].copy(Et).clampLength(0,0.095)}),zt.copy(J).invert(),V.forEach((j,te)=>{let Se=te?"R":"L",Ze=x.uPA.value[te],ve=x.uPB.value[te];ke("ha"+Se,Ze),ke(`f${Se}1b`,ve),ke(`f${Se}1a`,Be),Ze.lerp(ve,0.35),ve.addScaledVector(Be.sub(ve),-0.65),Ze.applyMatrix4(zt),ve.applyMatrix4(zt),x.uIn.value[te]=j.tuck,D.u.uTuck.value.setComponent(te,j.tuck)}),ke("spine",Be),Vt.step(Be,L),x.uFlop.value=It.clamp(Math.abs(Vt.out.y)*0.35+Math.max(0,Vt.out.z)*0.5,0,0.06),Ht(L),d.aim(J,K,Ft),O.aim(J,W),zt.copy(J).invert(),rt=Math.min(rt+L,Fs*6);let X=Math.sin(Nn*1.3)*0.00002;while(rt>=Fs)rt-=Fs,d.step((j)=>0.6*(1-j)**2+0.075+0.06*(j>0.95),X),O.step((j)=>0.5*(1-j)**2+(ue==="hoodUp"||ue==="hoodDown"?0.16:0.075),X),Z.forEach((j)=>j.step(J,zt,X)),xe.forEach(([j,te])=>j.step(te.where==="head"?W:te.where==="spine"?J:Ne[+te.where[4]],Nn,te.f?0.5:1.6));d.share(J),O.draw(J,W,Oe),Z.forEach((j)=>j.draw(Oe)),Ln()}let Ve=new Bl,on=new Te(9,9),ft=new I,ui=new I,nn=0,ms=!1,di=t.eyes??e;di.addEventListener("pointermove",(L)=>{let X=e.getBoundingClientRect();if(!X.width||!X.height)return;on.set((L.clientX-X.left)/X.width*2-1,1-(L.clientY-X.top)/X.height*2),ms=!0,ce=Nn}),di.addEventListener("pointerleave",()=>{nn=0,on.set(9,9)});function Xi(L){if(ms){ms=!1,Ve.setFromCamera(on,r);let j=Ve.intersectObject(sn?.surface??A.skin,!1)[0];if(j){if(M.worldToLocal(ft.copy(j.point)),!nn)ui.copy(ft);D.u.uDrag.value.lerp(Be.copy(ft).sub(ui).multiplyScalar(2.5).clampLength(0,0.16),0.5),ui.copy(ft),nn=1}else nn=0}let X=D.u.uTouch.value;X.x=ft.x,X.y=ft.y,X.z=ft.z,X.w+=(nn-X.w)*Math.min(1,L*9),D.u.uDrag.value.multiplyScalar(Math.exp(-L*3))}function vt(){let{clientWidth:L,clientHeight:X}=e;if(e.dataset.s===L+"x"+X)return;if(!L||!X)return;if(e.dataset.s=L+"x"+X,t.frame){let j=t.frame(L,X,e.dataset.whole);r.position.set(...j.from),o.target.set(0,j.look,0)}i.setSize(L,X,!1),r.aspect=L/X,r.fov=L/X<0.62?14.879999999999999/(L/X):24,r.updateProjectionMatrix()}let sn=await t.variant?.({root:M,meshes:A,face:B,coat:D,plumage:G,hood:O,strings:Z,quills:Ge,crest:de,looks:zs,see:ks,camera:r,phone:n}),Un=t.wardrobe?.({root:M,B:C,meshes:A,hood:O,strings:Z,pairs:Ce,coat:D,plumage:G,phone:n});function kt(L){Nn+=L,et(Nn,L),t.perform?.({dt:L,clock:Nn,B:C,face:B,floor:Ce[ye].floor}),xn(L),Un?.update(L),sn?.update(L,yt,ue,Nn-en,w.close),Xi(L),o.update(),D.updateMatrixWorld(),D.sync(r,Nn),D.u.uKey.value.copy(a.position).sub(a.target.position).normalize().transformDirection(r.matrixWorldInverse)}let Zt=0,En=0,gs=0,Ea=0,_o=0;function Ku(L){if(_o=requestAnimationFrame(Ku),!e.clientWidth||!e.clientHeight){Zt=gs=L,En=0;return}vt();let X=It.clamp((L-Zt)/1000,0,0.05)*(t.rate?.()??1),j=Math.ceil(X/0.0501)||1;for(let te=0;te<j;te++)kt(X/j);if(Zt=L,i.render(s,r),++En&&L-gs>1000){let te=Math.round(En*1000/(L-gs));if(t.fps?.(te,D.geometry.instanceCount),En=0,gs=L,t.clear&&(Ea=te<42?Ea+1:0)===2)if(Ea=0,i.getPixelRatio()>1)i.setPixelRatio(Math.max(1,i.getPixelRatio()-0.5)),e.dataset.s="";else D.geometry.instanceCount=Math.min(D.geometry.instanceCount,6000)}}return{canvas:e,variant:sn,wardrobe:Un,start:()=>{if(!_o)Zt=gs=performance.now(),En=Ea=0,_o=requestAnimationFrame(Ku)},stop:()=>{cancelAnimationFrame(_o),_o=0},feel:_n,play:Pe,walk(L){if(L&&!Hs)Ta=Nn;Hs=L},wear:Dn,pairs:Ce,addShoes:fo,dyeShoe:rc,paintJob:Xe,see:ks,looks:zs,addGlasses:Sa,meshes:A,face:B,hood:O,arms:V,camera:r,orbit:o,renderer:i,scene:s,coat:D,size:vt,run(L){vt();for(let X=0;X<L*60;X++)kt(0.016666666666666666);i.render(s,r)},view(L,X,j,te,Se){o.minDistance=0.5,r.position.set(L,X,j),o.target.set(0,te,0),o.update()}}}var oM=[{id:"dash",name:"Dash",about:"Quick off the mark"},{id:"zip",name:"Zip",about:"Cool under pressure"}],oo=[null,["Cherry","#e8432f"],["Tangerine","#ff8a1f"],["Sunny","#ffd23f"],["Lime","#8fd11f"],["Forest","#2f8f4a"],["Teal","#12a39a"],["Sky","#2ea7f2"],["Navy","#1f3b73"],["Grape","#7a3be8"],["Pink","#ff5e99"],["Cream","#f3ead8"],["Charcoal","#2b2b33"]],aM=["hoodie","shorts","shoes"];var $m={head:32,eyes:16,back:32,title:128},Ym=["head","eyes","back","title"],fs={head:[null,{id:"straw-hat",name:"Straw hat",code:"1f452",at:[47,22,58,-4],hat:!0},{id:"bow",name:"Bow",code:"1f380",at:[66,22,34,14]},{id:"cricket-cap",name:"Cricket cap",code:"1f9e2",at:[47,22,58,-6],hat:!0,need:{xp:400,topic:"cricket"}},{id:"headphones",name:"Headphones",code:"1f3a7",at:[50,43,103,0],need:{xp:200,category:"Music"}},{id:"hibiscus",name:"Hibiscus",code:"1f33a",at:[68,25,34,10],need:{xp:200,category:"India"}},{id:"helmet",name:"Player helmet",code:"1fa96",at:[51,20,60,0],hat:!0,need:{xp:300,category:"Gaming"}},{id:"top-hat",name:"Top hat",code:"1f3a9",at:[50,17,47,-5],hat:!0,need:{xp:400,category:"Movies"}},{id:"graduation-cap",name:"Graduation cap",code:"1f393",at:[50,20,54,0],hat:!0,need:{xp:600,category:"Science"}},{id:"crown",name:"Crown",code:"1f451",at:[50,18,43,0],hat:!0,need:{xp:3000}},{id:"party-hat",name:"Party hat",hat:!0,need:{gifts:1}},{id:"beanie",name:"Bobble hat",hat:!0,need:{gifts:7}},{id:"chef-hat",name:"Chef’s hat",hat:!0,need:{gifts:18}},{id:"propeller",name:"Propeller cap",hat:!0,need:{gifts:34}}],eyes:[null,{id:"glasses",name:"Glasses",code:"1f453",at:[50,54,66,0]},{id:"sunglasses",name:"Sunglasses",code:"1f576",at:[50,54,70,0],need:{days:3}},{id:"goggles",name:"Lab goggles",code:"1f97d",at:[50,54,74,0],need:{xp:200,category:"Science"}},{id:"dive-mask",name:"Dive mask",code:"1f93f",at:[52,52,72,0],need:{xp:300,category:"World"}},{id:"star-glasses",name:"Star glasses",need:{gifts:3}},{id:"heart-glasses",name:"Heart glasses",need:{gifts:14}}],back:[null,{id:"spotlight",name:"Spotlight",colors:["#ffe58a","#ff9a2b"]},{id:"lagoon",name:"Lagoon",colors:["#8ff0e0","#1a8fd1"]},{id:"sunset",name:"Sunset",code:"1f305",need:{xp:300}},{id:"skyline",name:"Skyline",code:"1f3d9",need:{xp:200,category:"TV shows"}},{id:"night-city",name:"Night city",code:"1f303",need:{xp:200,category:"Tech"}},{id:"sunrise",name:"Mountain sunrise",code:"1f304",need:{xp:200,category:"Sports"}},{id:"galaxy",name:"Galaxy",code:"1f30c",need:{xp:200,topic:"space"}},{id:"shooting-star",name:"Shooting star",code:"1f320",need:{xp:1000}},{id:"diwali",name:"Diwali sparkler",code:"1f387",need:{xp:600,category:"India"}},{id:"fireworks",name:"Fireworks",code:"1f386",need:{days:7}},{id:"confetti",name:"Confetti",need:{gifts:2}},{id:"candy",name:"Candy stripes",need:{gifts:10}},{id:"rainbow",name:"Rainbow",need:{gifts:28}}],title:[null,{id:"rookie",name:"Rookie"},{id:"quick-thinker",name:"Quick thinker",need:{xp:500}},{id:"quizmaster",name:"Quizmaster",need:{xp:2000}},{id:"legend",name:"Legend",need:{xp:6000}},{id:"on-fire",name:"On fire",need:{days:7}},{id:"unstoppable",name:"Unstoppable",need:{days:30}},{id:"desi-at-heart",name:"Desi at heart",need:{xp:300,category:"India"}},{id:"bharat-expert",name:"Bharat expert",need:{xp:1500,category:"India"}},{id:"cricket-captain",name:"Cricket captain",need:{xp:900,topic:"cricket"}},{id:"football-fanatic",name:"Football fanatic",need:{xp:400,topic:"football"}},{id:"bollywood-star",name:"Bollywood star",need:{xp:400,topic:"bollywood"}},{id:"movie-buff",name:"Movie buff",need:{xp:600,category:"Movies"}},{id:"binge-watcher",name:"Binge watcher",need:{xp:600,category:"TV shows"}},{id:"music-maestro",name:"Music maestro",need:{xp:600,category:"Music"}},{id:"game-hero",name:"Game hero",need:{xp:600,category:"Gaming"}},{id:"lab-genius",name:"Lab genius",need:{xp:900,category:"Science"}},{id:"tech-wizard",name:"Tech wizard",need:{xp:600,category:"Tech"}},{id:"globetrotter",name:"Globetrotter",need:{xp:600,category:"World"}},{id:"foodie",name:"Foodie",need:{xp:300,category:"Food"}},{id:"art-lover",name:"Art lover",need:{xp:400,category:"Arts"}},{id:"trendsetter",name:"Trendsetter",need:{xp:400,category:"Lifestyle"}},{id:"the-boss",name:"The boss",need:{xp:400,category:"Business"}},{id:"poll-expert",name:"Poll expert",need:{xp:400,category:"Politics"}},{id:"class-clown",name:"Class clown",need:{xp:300,category:"Comedy"}},{id:"early-bird",name:"Early bird",need:{gifts:5}},{id:"regular",name:"The regular",need:{gifts:23}},{id:"goal-getter",name:"Goal getter",need:{gifts:40}}]};var g2=[...new Set(Ym.flatMap((e)=>fs[e]).map((e)=>e?.need?.days).filter(Boolean))].sort((e,t)=>e-t);function nc(e){let t=Number.isSafeInteger(e)&&e>=0?e:0,n={mascot:t%12};t=Math.floor(t/12);for(let i of Ym){let s=t%$m[i];n[i]=fs[i][s]?s:0,t=Math.floor(t/$m[i])}n.kind=oM[t%8]?t%8:0,t=Math.floor(t/8);for(let i of aM)n[i]=oo[t%16]?t%16:0,t=Math.floor(t/16);return n}var ao=Math.PI,dr="#231d30",ic="#fffaf0",Zm="#204ac6",lo="#fa2e62",Kn="#ffc121";function Km(e){let t=new Wt;t.name=e;function n(a,l,c,h,u,d=1){let f=new dn({color:l,roughness:0.36,metalness:l===Kn?0.36:0.05,transparent:d<1,opacity:d,depthWrite:d===1,side:xt}),_=new nt(a,f);return _.position.set(c,h,u),_.castShadow=_.receiveShadow=d===1,t.add(_),_}function i(a,l,c,h,u,d,f,_){let x=n(new ls(1,36,24),a,l,c,h,_);return x.scale.set(u,d,f),x}function s(a,l,c,h,u=c){return n(new Wr(u,c,h,64),a,0,l,0)}function r(a,l,c,h=!1){let u=new nr(l.map((d)=>new I(...d)),h);return n(new ta(u,72,c,10,h),a,0,0,0)}let o=[-1,1];switch(e){case"straw-hat":i("#edac4d",0,0.655,0,1.14,0.073,1.06),s("#ffd06e",0.83,0.689,0.37,0.587),s("#e74736",0.769,0.692,0.103,0.667);break;case"bow":for(let a of o)i(lo,0.65+a*0.151,0.738,0.59,0.186,0.146,0.089).rotation.z=a*0.26;i("#d31947",0.65,0.738,0.68,0.083,0.112,0.069);break;case"cricket-cap":case"propeller":case"helmet":{let a=e==="helmet"?"#7949dc":e==="propeller"?"#e43543":Zm;if(i(a,0,0.53,0,0.948,0.568,0.912),i(a,0,0.597,0.688,0.757,0.065,0.524),i(Kn,0,1.104,0,0.083,0.046,0.083),e==="propeller")s(Kn,1.17,0.032,0.13),i("#32d6ca",0,1.244,0,0.5,0.031,0.098).name="Rotor";else if(e==="helmet"){for(let l of o)i(a,0.89*l,0.283,0.05,0.14,0.355,0.355);s(Kn,0.748,0.881,0.069,0.84)}else i(ic,0,0.805,0.794,0.115,0.106,0.037);break}case"headphones":r(dr,Array.from({length:19},(a,l)=>[1.035*Math.cos(l*ao/18),0.05+1.02*Math.sin(l*ao/18),-0.132]),0.071);for(let a of o)i(dr,a*1.03,0.029,0,0.158,0.35,0.292),i("#465378",a*1.139,0.029,0,0.119,0.294,0.245),i(Kn,a*1.248,0.029,0,0.018,0.12,0.106);break;case"hibiscus":for(let a=0;a<5;a++){let l=2*ao*a/5;i(lo,0.69+0.14*Math.cos(l),0.551+0.14*Math.sin(l),0.596,0.16,0.109,0.067).rotation.z=l}i(Kn,0.69,0.551,0.677,0.084,0.084,0.058);break;case"top-hat":s(dr,0.687,0.916,0.092),s(dr,0.954,0.608,0.55,0.669),s(lo,0.817,0.643,0.116,0.657);break;case"graduation-cap":s(dr,0.776,0.681,0.271),n(new Oi(1.45,0.103,1.45),dr,0,0.954,0).rotation.y=ao/4,r(Kn,[[0,1.032,0],[0.99,0.997,0],[1.024,0.748,0.06],[1.02,0.453,0.093]],0.023),i(Kn,1.02,0.433,0.093,0.061,0.13,0.06);break;case"crown":{s(Kn,0.811,0.727,0.21,0.715);let a=new Wr(0.792,0.721,0.3,16,1,!0),l=a.attributes.position;for(let c=0;c<=16;c++)if(c%2)l.setY(c,-0.116);ar(a),n(a,Kn,0,1.035,0);for(let c=0;c<8;c++){let h=c*ao/4;i(Kn,0.792*Math.sin(h),1.189,0.792*Math.cos(h),0.06,0.06,0.06),i(c%2?Zm:lo,0.723*Math.sin(h),0.836,0.723*Math.cos(h),0.076,0.09,0.076)}break}case"party-hat":s("#7941ec",1.078,0.566,0.677,0.026),i(Kn,0,1.45,0,0.102,0.102,0.102);for(let a=0;a<3;a++)s(lo,0.854+a*0.163,0.512-a*0.13,0.065,0.46-a*0.13);break;case"beanie":i("#ed335d",0,0.616,0,0.87,0.505,0.843),s("#c11941",0.647,0.908,0.186,0.877),i(ic,0,1.178,0,0.168,0.168,0.168);break;case"chef-hat":s(ic,0.852,0.654,0.314,0.721);for(let a=-1;a<=1;a++)i(ic,a*0.443,1.07-0.064*Math.abs(a),0,0.442,0.31,0.719);break;default:{let a=e==="heart-glasses",l=e==="star-glasses",c=e==="goggles",h=e==="dive-mask",u=e==="sunglasses",d=l||c?Kn:a||h?lo:dr;r(d,[[-0.082,0.103,1.076],[0,0.142,1.096],[0.082,0.103,1.076]],0.035);for(let f of o){let _=f*0.333,x=Array.from({length:l?10:48},(p,g)=>{let v=2*ao*g/(l?10:48),b=l?g%2?0.222:0.348:0.289;if(a)return[_+0.282*Math.sin(v)**3,0.119+0.018*(13*Math.cos(v)-5*Math.cos(2*v)-2*Math.cos(3*v)-Math.cos(4*v)),1.086];return[_+b*Math.sin(v),0.083+b*Math.cos(v)*(l?1:0.865),1.085]});if(r(d,x,l?0.046:0.039,!0),!l&&!a)i(u?"#191329":c||h?"#62dafa":"#e6fbff",_,0.083,1.077,0.284,0.237,0.041,u?0.91:0.21);r(d,[[0.59*f,0.112,1.058],[0.795*f,0.125,0.789],[1.004*f,0.094,0.25],[0.993*f,0.017,-0.277]],0.035)}if(h||c)r(d,[[-0.661,0.021,1.07],[-0.615,0.337,1.064],[0,0.385,1.064],[0.615,0.337,1.064],[0.661,0.021,1.07]],0.045)}}return t}function sc(e,t){let n=fs.head.map((s)=>{if(!s)return null;let r=Km(s.id);return r.visible=!1,e.add(r),r});for(let s of fs.eyes.slice(1)){let r=Km(s.id);r.visible=!1,e.add(r),t.push({name:s.name,parts:[r]})}let i=0;return{hat(s){i=s},step(s,r){n.forEach((l,c)=>{if(l)l.visible=c===i&&r<0.34});let o=n[i]?.getObjectByName("Rotor");if(o)o.rotation.y+=s*5;let a=fs.head[i]?.hat&&r<0.34;e.getObjectByName("Crown").visible=!a,e.getObjectByName("Forelock").visible=!a}}}var Xu={cool:[0.91,0.94,0,1.23,0.77,0,0.24,-0.07,0],neutral:[0,0,0,1.08,0.86,0.003,-0.106,-0.106,0],proud:[0.19,1,0,0.62,0.32,0.018,0.32,0.26,0.24],oops:[0.38,-0.76,0.58,0.98,0.77,0.035,-0.46,-0.35,-0.105],wry:[0.055,0.62,0,0.93,0.62,0.012,-0.36,0.16,0.025],grin:[0.49,1,0,1,0.62,0.03,0.21,-0.08,0.04],happy:[0.99,1,0,1.24,0.61,0.037,0.21,-0.09,0.07],wink:[0.75,1,0,1.26,0.65,0.03,0.28,-0.16,0.08],laugh:[1,1,0,-0.12,-0.16,0.023,0.15,-0.04,0.1],think:[0.03,-0.3,0,0.9,0.74,0.004,0.35,-0.26,0.015],wow:[0.92,0,1,1.45,1.19,0.081,0.04,-0.11,0.18],sad:[0.04,-0.97,0,0.87,0.87,-0.046,-0.46,-0.49,-0.23],angry:[0.12,-0.89,0,0.36,0.71,-0.093,0.62,0.58,0.15],sleepy:[0.085,0,0,0.08,0.44,-0.075,-0.11,-0.19,-0.18]},M2=Object.keys(Xu);function jm(){let e=new Map;return(t,n,i,s,r,o,a={})=>{let l=Xu[t]??Xu.cool,c=Math.max(1,Math.ceil(o*120)),h=o/c;function u(p,g,v=25,b=0.82){let S=e.get(p);if(!S)S=[g,0],e.set(p,S);for(let E=0;E<c;E++)S[1]+=(v*v*(g-S[0])-2*b*v*S[1])*h,S[0]+=S[1]*h;return S[0]}let d=u("crest",l[8]+r,17,0.43),f={face:[u("open",a.open??l[0]),u("curve",a.curve??l[1]),u("round",a.round??l[2])],Crown:[[d*0.12,0,d*0.19]],Forelock:[[0,0,u("lock",d*0.13,20,0.48)]]},_=f.face[0]=Math.max(0,Math.min(1,f.face[0]));f.Maxilla=[[-0.12*_,0,0]],f.Mandible=[[0.505*_,0,0]];let x=u("bias",t==="angry"?0.36:t==="sad"?-0.24:0);for(let[p,g]of[["L",1],["R",-1]]){let v=u("squint"+p,t==="oops"&&g>0?0.74:t==="wry"&&g<0?0.41:0,31),b=u("wink"+p,t==="wink"&&g<0?1:0,33),S=Math.min(1,Math.max(s,b,v,a["lid"+p]??0)),E=u("lift"+p,0.43+(a["brow"+p]??l[5])-0.038*g*u("arch"+p,t==="neutral"?0:1)-0.05*b),M=u("slope"+p,l[g>0?6:7]);f["Brow"+p]=[[0,0,g*M],[g*0.303,E,0.773-(E-0.425)*0.58]],f["Look"+p]=[[-(a.up??i),(a.gaze??n)-g*0.044,0]],f["Upper"+p]=[[-u("high"+p,l[3],32)*(1-S)-0.112*S,0,g*x]],f["Lower"+p]=[[u("low"+p,l[4],32)*(1-S)-0.15*S,0,g*x]]}return f}}function lM(e,t,n,i){let s=new DataView(e),r=0;while(r<e.byteLength){let o=new TextDecoder().decode(new Uint8Array(e,r,16)).split("\x00")[0],a=t[o],l=s.getUint32(r+16,!0);r+=20;let c=[];if(o==="Plumage")for(let p=0;p<l;p++){let g=r+p*12+9;if(Math.hypot(s.getInt8(g),s.getInt8(g+1),s.getInt8(g+2))/480<0.105)c.push(p)}let h=c.length*(i?1:3),u=l+h,d=new li;d.setAttribute("position",new ot([-1,0,0,1,0,0,-1,0.55,0,1,0.55,0,0,1,0],3)),d.setIndex([0,1,2,2,1,3,2,3,4]);for(let[p,g,v]of[["p",0,20000],["n",6,127],["d",9,480]]){let b=new Float32Array(3*u);for(let S=0;S<l;S++)for(let E=0;E<3;E++){let M=r+S*12+g;b[3*S+E]=(g?s.getInt8(M+E):s.getInt16(M+E*2,!0))/v}for(let S=0;S<h;S++)for(let E=0;E<3;E++){let M=Math.sin((S+1)*(12.9898+E*37.71))*43758.5453;b[3*(l+S)+E]=b[3*c[S%c.length]+E]+(p==="p"?(M-Math.floor(M)-0.5)*0.034:0)}d.setAttribute(p,new Mn(b,3))}r+=12*l;let f=i?1:2;for(let p of["p","n","d"])d.attributes[p].meshPerAttribute=f;d.instanceCount=i?Math.ceil(l*0.74):u*f;let _=new qn({side:xt,uniforms:{colour:{value:a.material.color},lag:n.u.uLin,wind:n.u.uTime,bolt:{value:o==="Lightning"?1:0},width:{value:(o.startsWith("Arch")?0.0026:o==="Lightning"?0.0029:0.0036)*(i?1.95:1)},stroke:n.u.uTouch,drag:n.u.uDrag,local:{value:new Ee}},vertexShader:`attribute vec3 p,n,d; uniform mat4 local; uniform vec4 stroke;
      uniform vec3 colour,lag,drag; uniform float wind,width,bolt; varying vec3 tint;
      void main(){
        float t=position.y, seed=fract(dot(p,vec3(91.13,61.91,32.73)));
        float fan=${i?"0.":"mod(float(gl_InstanceID),2.)-.5"};
        vec3 q=(local*vec4(p,1.)).xyz-stroke.xyz;
        float touch=stroke.w*exp(-dot(q,q)*25.);
        float span=length(d),fine=mix(.34,1.,smoothstep(.02,.11,span));   // short hairs are thin hairs
        vec3 bend=lag*.34+vec3(.008*sin(wind*2.+8.*p.x),0.,0.)+touch*(drag-.07*n);
        vec3 v=normalize(d+bend*length(d)*6.+vec3(.0001))*length(d);
        vec3 side=normalize(cross(normalMatrix*d,vec3(0.,0.,1.))+vec3(.00001));
        vec3 pos=p+n*(length(d)*.13*4.*t*(1.-t)-.002)+mix(d,v,t)*t;
        vec3 view=(modelViewMatrix*vec4(pos,1.)).xyz+side*width*fine*(position.x*(1.-.6*t)+fan*(1.75+2.8*t*seed));
        vec3 N=normalize(normalMatrix*(n+normalize(d)*.13));
        float light=.54+.64*max(0.,dot(N,normalize(vec3(-.43,.78,.68))));
        float edge=pow(1.-abs(N.z),3.);
        tint=(colour*light+edge*vec3(1.,.49,.16))*(.78+.38*seed+.1*fan)*(.48+.81*t);
        tint+=bolt*vec3(.37,.224,.008)*(.34+t);
        gl_Position=projectionMatrix*vec4(view,1.);
      }`,fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),x=new nt(d,_);x.frustumCulled=!1,x.onBeforeRender=()=>_.uniforms.local.value.copy(t.DashFace.parent.parent.matrixWorld).invert().multiply(a.matrixWorld),a.add(x)}}async function cM(e){if(!e.ok)throw Error("No head: "+e.status);let t=await e.arrayBuffer(),[n,i]=new Uint8Array(t,0,2);return n===31&&i===139?new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():t}async function Jm({meshes:e,face:t,coat:n,plumage:i,hood:s,strings:r,quills:o,crest:a,looks:l,see:c,phone:h}){let[u,d]=await Promise.all([fetch("/dash/face.glb").then(cM).then((A)=>new ur().parseAsync(A,"")),fetch("/dash/down.bin").then((A)=>A.arrayBuffer())]),f={};u.scene.traverse((A)=>{if(f[A.name]=A,!A.isMesh)return;if(A.castShadow=A.receiveShadow=!0,/^White/.test(A.name))A.material.roughness=0.15;if(A.material.side=xt,/^(Light|Glint|Pupil|Iris|Tongue|Smile|Inner|Gape)/.test(A.name))A.material=new Xn({color:A.material.color,side:xt}),A.castShadow=!1});let _=f.DashFace;f.Plumage.material.roughness=0.98,f.Plumage.material.envMapIntensity=0.25;for(let A of["L","R"]){let F=f["Iris"+A];F.material.color.set("#ffffff"),F.material.onBeforeCompile=(Z)=>{Z.vertexShader=`varying vec3 vEye;
`+Z.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vEye=position;`),Z.fragmentShader=`varying vec3 vEye;
`+Z.fragmentShader.replace("#include <color_fragment>",`
        // Amber fibres run out from the pupil to a dark ring. Light pools at the bottom, as in a real eye.
        float r=length(vEye.xy)/.138,a=atan(vEye.y,vEye.x);
        float fibre=.5+.5*sin(a*34.+2.2*sin(a*7.)+r*3.);fibre=mix(fibre,.5+.5*sin(a*71.+1.7*sin(a*11.)),.42);
        vec3 amber=mix(vec3(.23,.040,.006),vec3(1.,.36,.035),smoothstep(.42,-.95,vEye.y/.138)*.72+.28*fibre);
        amber*=.66+.55*fibre;
        amber=mix(amber,vec3(1.,.55,.12),.35*smoothstep(.80,.62,r)*fibre);
        diffuseColor.rgb=mix(amber,vec3(.030,.008,.006),smoothstep(.84,.97,r));`)};let N=f["White"+A].material=f["White"+A].material.clone(),D=f["Eye"+A].position;N.onBeforeCompile=(Z)=>{Z.uniforms.uSocket={value:D},Z.vertexShader=`varying vec3 vBall;
`+Z.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vBall=position;`),Z.fragmentShader=`varying vec3 vBall; uniform vec3 uSocket;
`+Z.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        float out_=length((vBall+uSocket)/vec3(1.001,.945,.9));
        diffuseColor.rgb=mix(vec3(.028,.008,.006),diffuseColor.rgb*mix(.78,1.,smoothstep(1.02,1.12,out_)),smoothstep(1.004,1.022,out_));`)};let G=f["Pupil"+A],B=G.geometry.attributes.position,O=new I;for(let Z=0;Z<B.count;Z++){O.fromBufferAttribute(B,Z);let V=O.length();O.x*=0.7,O.y*=0.7,O.setLength(V),B.setXYZ(Z,O.x,O.y,O.z)}B.needsUpdate=!0,G.material.color.set("#200d16")}for(let A of["ArchL","ArchR"])f[A].scale.set(1.08,1.42,1.12),f[A].material.color.set("#3b0f08"),f[A].material.envMapIntensity=0.2;f.Plumage.material.onBeforeCompile=(A)=>{A.vertexShader=`varying vec3 vLocalFur;
`+A.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vLocalFur=position;`),A.fragmentShader=`varying vec3 vLocalFur;
`+A.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float fuzz=fract(sin(dot(floor(vLocalFur*1050.),vec3(12.,79.,113.)))*4375.);
      diffuseColor.rgb*=vec3(.66,.52,.30)*(.84+.24*fuzz);   // deep between the hairs, like real fur`).replace("#include <opaque_fragment>",`outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
#include <opaque_fragment>`)},_.position.set(0,2.656,0),_.scale.set(0.756,0.755,0.693),t.eyes.forEach((A)=>A.group.visible=!1),t.brows.mesh.visible=!1,t.group.add(_);for(let A of["mouth","tongue","beak"])e[A].visible=!1;let x=e.skin.geometry,p=x.attributes.position,g=x.index.array,v=[];for(let A=0;A<g.length;A+=3)if(p.getY(g[A])<1.92)v.push(g[A],g[A+1],g[A+2]);x.setIndex(v);for(let A of a)A.wide=0;for(let A of[n,i]){let F=A.geometry,{aM:N}=F.attributes,D=0;for(let G=0;G<N.count;G++)if(N.getX(G)>0){for(let B of Object.values(F.attributes))if(B.isInstancedBufferAttribute)B.copyAt(D,B,G);D++}F.instanceCount=D}lM(d,f,n,h),l.unshift({name:"No glasses",parts:[]});let b=sc(_,l);c(0);let S=jm(),E={},M=[f.Smile,f.Tongue];f.Bill.traverse((A)=>{if(A.morphTargetDictionary)M.push(A)});function m(A){f.Bill.visible=A,f.Smile.visible=f.Tongue.visible=!A}m(!0);let y=new Te(-0.45,0.377);function R(A,F){let N=new Me(A);for(let O of["Plumage","LidUpperL","LidLowerL","LidUpperR","LidLowerR"])f[O].material.color.copy(N);e.skin.material.color.copy(N);let D=N.clone().multiply(new Me(0.84,0.84,0.4));for(let O of[n,i]){let Z=O.geometry.attributes.aC;for(let V=0;V<O.geometry.instanceCount;V++)Z.setXYZ(V,Math.sqrt(D.r),Math.sqrt(D.g),Math.sqrt(D.b));Z.needsUpdate=!0}let G=N.clone().lerp(new Me("#ffbf19"),0.34),B=new Me("#ffb80f");if(o.list.forEach((O,Z)=>{let V=O.where[0]==="h"&&O.where!=="head"&&O.wide>0.075||O.where==="spine";(V?N.clone().lerp(B,0.16):N.clone().multiplyScalar(0.86)).toArray(o.c0.array,Z*3),(V?N.clone().lerp(B,0.8):G).toArray(o.c1.array,Z*3)}),o.c0.needsUpdate=o.c1.needsUpdate=!0,F){for(let O of[e.hoodie,e.sleeve,e.pocket,s.mesh,e.rib])O.material.color.set(F).multiplyScalar(O===e.rib?0.71:1),O.material.sheenColor.copy(O.material.color);r.forEach((O)=>O.group.children[0].material.color.set(F).multiplyScalar(0.55))}}R("#ff6806","#73c21e");function C(A,F,N,D,G){b.step(A,s.s);let B=F==="cool"&&!G&&!N&&D<1.85,O=B?-0.45:t.gaze.x,Z=B?0.377:t.gaze.y,V=F,re=1-Math.exp(-A*29);y.x+=(O-y.x)*re,y.y+=(Z-y.y)*re;let Y=V==="laugh"&&E.open==null?{...E,open:0.83+0.16*Math.sin(15*D)}:E,Q=S(V,y.x,y.y,t.shut,n.u.uLin.value.y,A,Y);for(let[ee,H]of Object.entries(Q))if(ee==="face"){for(let he of M){let{morphTargetDictionary:de,morphTargetInfluences:fe}=he;if(de.Open!==void 0)fe[de.Open]=H[0];if(de.Curve!==void 0)fe[de.Curve]=H[1];if(de.Round!==void 0)fe[de.Round]=H[2]}f.BillTongue.visible=H[0]>0.23}else if(f[ee].rotation.set(...H[0],"YXZ"),H[1])f[ee].position.fromArray(H[1]);f.Crown.scale.set(1-0.43*s.s,1-0.49*s.s,1-0.65*s.s)}return{nodes:f,update:C,dye:R,beak:m,hat:b.hat,custom:E,surface:f.Plumage}}var{clamp:Qm,smoothstep:e0}=It,Tn=(e,t,n)=>e<t?e0(n,e,t):1-e0(n,t,e),t0=`uniform highp sampler2D bones; uniform mat4 bind;
  mat4 joint(float i){int k=int(i+.5)*4,c=textureSize(bones,0).x;
    return mat4(texelFetch(bones,ivec2(k%c,k/c),0),texelFetch(bones,ivec2((k+1)%c,(k+1)/c),0),texelFetch(bones,ivec2((k+2)%c,(k+2)/c),0),texelFetch(bones,ivec2((k+3)%c,(k+3)/c),0));}
  mat4 skinned(vec4 j,vec4 w){return (joint(j.x)*w.x+joint(j.y)*w.y+joint(j.z)*w.z+joint(j.w)*w.w)*bind;}`;function qu({neutral:e,arm:t,hand:n,tri:i,rnd:s,count:r,gap:o=0,keep:a}){let l=(p,g)=>e[3*p+g],c=new Float64Array(i.length/3),h=new I,u=h.clone(),d=h.clone(),f=0;for(let p=0;p<c.length;p++)h.fromArray(e,3*i[3*p]),u.fromArray(e,3*i[3*p+1]),d.fromArray(e,3*i[3*p+2]),f+=u.sub(h).cross(d.sub(h)).length()/2,c[p]=f;let _=new Map,x=[];for(let p=Math.round(f*r);p>0;p--){let g=s()*f,v=0,b=c.length-1;while(v<b){let C=v+b>>1;if(c[C]<g)v=C+1;else b=C}let S=s(),E=s();if(S+E>1)S=1-S,E=1-E;let M=[i[3*v],i[3*v+1],i[3*v+2]],m=[1-S-E,S,E],y=(C)=>C(M[0])*m[0]+C(M[1])*m[1]+C(M[2])*m[2],R={id:M,w:m,x:y((C)=>l(C,0)),y:y((C)=>l(C,1)),z:y((C)=>l(C,2)),a:y((C)=>t[C]),h:y((C)=>n[C])};if(!a(R))continue;if(o){let C=[R.x,R.y,R.z].map((N)=>Math.floor(N/o)),A=!1;for(let N=-1;N<2&&!A;N++)for(let D=-1;D<2&&!A;D++)for(let G=-1;G<2&&!A;G++)for(let B of _.get(C[0]+N+","+(C[1]+D)+","+(C[2]+G))||[])if(Math.hypot(B.x-R.x,B.y-R.y,B.z-R.z)<o){A=!0;break}if(A)continue;let F=C.join();_.has(F)?_.get(F).push(R):_.set(F,[R])}x.push(R)}return x}var n0=({x:e,y:t,a:n})=>(1-0.38*Tn(1.88,2.16,t)*(1-n))*(1-0.3*Tn(0.42,0.62,Math.abs(e))*Tn(1.98,1.75,t)*Tn(1.02,1.25,t)*(1-n))*(1-0.32*Tn(0.26,0.06,Math.abs(e))*Tn(1.02,0.8,t));function i0({name:e,body:t,neutral:n,arm:i,hand:s,coat:r,plumage:o,phone:a}){let l=t.geometry,c=e==="Zip",h=20261231,u=()=>{h=h+1831565813|0;let B=Math.imul(h^h>>>15,1|h);return B=B+Math.imul(B^B>>>7,61|B)^B,((B^B>>>14)>>>0)/4294967296},d={neutral:n,arm:i,hand:s,tri:l.index.array,rnd:u},f={back:{value:new Ee},bones:{value:null},bind:{value:t.bindMatrix}},_=c?v():x();function x(){let B=qu({...d,count:a?2600:6400,keep:(Y)=>Y.y>0.385+0.03*u()});if(!a)for(let Y of qu({...d,count:30000,keep:(Q)=>Q.y<0.4&&Q.y>0.03}))B.push(Object.assign(Y,{foot:1}));for(let Y of B){let Q=Math.hypot(Y.x/0.5,(Y.y-1.46)/0.53)+(u()-0.5)*0.2;Y.pale=Tn(1.1,0.74,Q)*Tn(0.05,0.25,Y.z)*(1-Y.a);let ee=Tn(0.55,1,Y.h);if(Y.len=Y.foot?0.012+0.012*u():(0.112*(1-Y.a)+0.078*Y.a+0.022*Y.pale+0.05*(1-Y.a)*Tn(0.62,0.44,Y.y)+0.05*Y.a*Tn(1.42,1.02,Y.y)*(1-ee))*(1-0.38*ee)*(0.74+0.5*u()),!Y.foot)Y.len*=1-(1-Y.a)*Tn(0.56,0.43,Y.y)*(0.1+0.5*u());Y.shade=Y.foot?1:n0(Y),Y.out=0.44,Y.loose=1}r.visible=o.visible=!1;let O=new li;O.setAttribute("position",new ot([-1,0,0,1,0,0,-1,0.38,0,1,0.38,0,-1,0.72,0,1,0.72,0,0,1,0],3)),O.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]);let Z={...f,colour:{value:new Me},soft:{value:new Me},lag:r.u.uLin,wind:r.u.uTime,rim:{value:new I(1,0.49,0.16)},width:{value:a?0.0082:0.0042}},V=new qn({side:xt,uniforms:Z,vertexShader:`
      attribute vec3 p,n,d,m; attribute vec4 j,w; ${t0}
      uniform vec3 colour,soft,lag,rim; uniform float wind,width; varying vec3 tint;
      void main(){
        float t=position.y,seed=fract(dot(p,vec3(91.13,61.91,32.73)));
        float fan=${a?"0.":"mod(float(gl_InstanceID),2.)-.5"};
        mat4 b=skinned(j,w);
        float len=length(mat3(b)*d),fine=mix(.30,1.,smoothstep(.015,.075,len));
        vec3 N=normalize(mat3(b)*n),D=normalize(mat3(b)*d)*len,root=(b*vec4(p,1.)).xyz;
        vec3 bend=lag*.30+vec3(.007*sin(wind*2.+8.*p.x+5.*p.y),0.,.004*sin(wind*1.6+7.*p.y));
        vec3 v=normalize(D+bend*len*6.+vec3(.0001))*len;
        v+=N*max(0.,.14*len-dot(v,N));            // never bend into the skin
        vec3 pos=root+N*(len*.15*4.*t*(1.-t)-.004)+mix(D,v,t)*t;
        vec3 flow=(viewMatrix*vec4(D,0.)).xyz,face=normalize((viewMatrix*vec4(N+normalize(D)*.13,0.)).xyz);
        vec3 side=normalize(cross(flow,vec3(0.,0.,1.))+vec3(.00001));
        vec3 view=(viewMatrix*vec4(pos,1.)).xyz+side*width*fine*(position.x*(1.-.62*t)*(.8+.5*seed)+fan*(1.9+3.4*t*seed));
        float light=.54+.64*max(0.,dot(face,normalize(vec3(-.43,.78,.68)))),edge=pow(1.-abs(face.z),3.),k=max(m.x,m.z);
        vec3 base=mix(mix(colour,soft,m.x),vec3(.95,.36,.045),m.z);
        tint=(base*light+edge*mix(rim,soft,k*.6)*.85)*(.78+.38*seed+.1*fan)*(mix(.48,.66,k)+mix(.81,.58,k)*t)*m.y;
        gl_Position=projectionMatrix*vec4(view,1.);
      }`,fragmentShader:`varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),re=new Me(16764820);return{roots:B,geo:O,mat:V,copies:a?1:2,extra:(Y)=>[Y.pale,Y.shade,Y.foot?1:0],tint(Y){Z.colour.value.copy(Y),Z.soft.value.copy(Y).lerp(re,0.82)}}}let p,g;function v(){let{aM:B,aV:O,aC:Z}=o.geometry.attributes,V=[];for(let H=0;H<B.count;H++)if(B.getX(H)<0.5)V.push([Math.hypot(O.getX(H),O.getY(H),O.getZ(H))*0.5,Z.getX(H),Z.getY(H),Z.getZ(H)]);let re=qu({...d,count:14000,gap:a?0.056:0.041,keep:(H)=>H.y>0.4&&H.h<0.75&&(H.z<0.12||H.y<2.32+0.08*Math.sin(9*H.x)+0.1*(u()-0.5))});for(let H of re){let[he,de,fe,pe]=V[Math.floor(u()*V.length)],Ge=Math.hypot(H.x/0.5,(H.y-1.543)/0.596)+(u()-0.5)*0.13;H.pale=Tn(1.03,0.93,Ge)*Tn(0.05,0.25,H.z)*(1-H.a),H.throat=Tn(2.02,2.24,H.y)*(H.z>0.12?1:0),H.len=Qm(he,0.105,0.165)*(1-0.12*H.a)*(1-0.18*H.throat)*(1-0.3*(1-H.a)*Tn(0.66,0.44,H.y))*(a?1.2:1);let xe=H.pale,Ne=n0(H);H.own=[de,fe,pe],H.sh=Math.sqrt(Ne)*(1.1-0.12*xe),H.rgb=[de+(0.7-de)*xe,fe+(0.9-fe)*xe,pe+(1-pe)*xe].map((je)=>je*H.sh),H.seed=u(),H.out=0.17,H.loose=0.22}let Y=a?to(2,5):to(4,8),Q={...r.u,...f,uBarbs:{value:2.6},uFray:{value:0.45}},ee=ga(Kl({roughness:0.9,envMapIntensity:0.7}),Q,`
      float t=position.y,X=position.x,seed=m.x; mat4 b=back*skinned(j,w);
      vec3 root=(b*vec4(p,1.)).xyz,nrm=normalize(mat3(b)*n),v=mat3(b)*d; float len=length(v);
      float gust=sin(uTime*1.3+root.x*3.+root.y*2.)+.5*sin(uTime*2.7+root.z*5.+seed*2.);
      vec3 bend=(uLin*.6+vec3(.012,.004,.008)*gust)*(.6+.8*seed)*len/.13*.6;
      bend*=.42*len/(.42*len+length(bend)); bend-=nrm*max(0.,dot(bend,nrm))*.6;
      vec3 tip=v+bend; tip+=nrm*max(0.,.10*len-dot(tip,nrm)); tip=normalize(tip)*len;
      vec3 c=root+v*t+(tip-v)*t*t,tan_=normalize(v+(tip-v)*2.*t),side=normalize(cross(tan_,nrm)),up=cross(side,tan_);
      float W=len*(.36+.08*seed)*(1.-.45*m.y)*outline(t,.40); c+=side*X*W-up*X*X*W*.20+nrm*(.004+.05*len*t);
      vCol=tone*tone*mix(.26,1.25,smoothstep(.20,.95,t))*(.84+.32*seed); vF=vec3(X,t,9.); vSeed=seed;
      vec3 objectNormal=normalize(up+side*X*.30+tan_*(.40*t-.05));`,`attribute vec3 p,n,d,m,tone; attribute vec4 j,w; ${t0} uniform mat4 back; uniform float uTime; uniform vec3 uLin;`);return{roots:re,geo:Y,mat:ee,copies:1,extra:(H)=>[H.seed,H.throat,0],tint(H){let he=H.clone();g??=he;let de=g.equals(he),fe=(xe,Ne,je)=>0.3*xe+0.59*Ne+0.11*je,pe=fe(...new Me("#1fa4f5"));he.multiplyScalar(1.4285714285714286);let Ge=[0.7,0.9,1].map((xe,Ne)=>de?xe:Math.sqrt(Math.min(1,0.8+0.2*he.toArray()[Ne])));for(let xe of re){let Ne=Qm(fe(...xe.own.map((ze)=>ze*ze))/pe,0.12,1.5),je=de?xe.own:he.toArray().map((ze)=>Math.sqrt(Math.min(1,ze*Ne)));xe.rgb=je.map((ze,Qe)=>(ze+(Ge[Qe]-ze)*xe.pale)*xe.sh)}if(p)N(p)}}}let{roots:b,geo:S,copies:E}=_,M={p:3,n:3,d:3,j:4,w:4,m:3,...c?{tone:3}:{}},m={};for(let[B,O]of Object.entries(M))S.setAttribute(B,m[B]=new Mn(new Float32Array(b.length*O),O,!1,E));for(let B of b)B.near=B.a<0.02&&B.y>1.83&&(c&&B.y>=2.16?B.z>0.12:Math.abs(B.x)<0.5),B.j=[u()-0.5,u()-0.5,u()-0.5];let y=new nt(S,_.mat);if(y.name=e+(c?" | Body feathers":" | Body fur"),y.frustumCulled=!1,c)y.receiveShadow=!0;y.onBeforeRender=()=>{let B=t.skeleton;if(!B.boneTexture)B.computeBoneTexture();f.bones.value=B.boneTexture,f.back.value.copy(y.matrixWorld).invert()},t.add(y);let R=new I,C=R.clone(),A=R.clone(),F=R.clone();function N(B){p=B;let O=l.attributes.position,Z=l.attributes.normal,V=l.attributes.skinIndex,re=l.attributes.skinWeight,Y=0;for(let Q of b){if(B.Hoodie&&Q.y>1.16&&!Q.near&&Q.a<0.5)continue;if(B.Hoodie&&Q.a>0.02&&Q.h<0.5)continue;if(B.Shorts&&Q.a<0.5&&Q.y>0.6&&Q.y<1.24)continue;if(B.Sneakers&&Q.a<0.5&&Q.y<0.5)continue;R.set(0,0,0),C.set(0,0,0);let ee=new Map;for(let xe=0;xe<3;xe++){let Ne=Q.id[xe],je=Q.w[xe];R.addScaledVector(F.fromBufferAttribute(O,Ne),je),C.addScaledVector(F.fromBufferAttribute(Z,Ne),je);for(let ze=0;ze<4;ze++){let Qe=V.getComponent(Ne,ze);ee.set(Qe,(ee.get(Qe)||0)+je*re.getComponent(Ne,ze))}}C.normalize(),A.set(Math.sign(Q.x)*0.16*(1-Q.a)+Q.j[0]*0.55*Q.loose,-1+Q.j[1]*0.35*Q.loose,Q.j[2]*0.55*Q.loose);let H=1.5*Math.max(0,C.y)*Tn(1.2,1.6,Q.y)/Math.max(0.05,Math.hypot(Q.x,Q.z*(1-0.6*Q.a)));A.x+=Q.x*H,A.z+=Q.z*(1-0.6*Q.a)*H;let he=0.15*Q.loose,de=Q.y*0.7;A.x+=he*(Math.sin(31*Q.x+17*de)+Math.sin(-23*Q.z-29*de)),A.z-=he*Math.sin(-27*Q.z+19*Q.x),A.addScaledVector(C,-A.dot(C)).normalize().addScaledVector(C,Q.out+0.3*Q.j[1]*Q.loose).normalize();let fe=Q.len;if(B.Hoodie&&Q.near)fe*=0.75;if(B.Shorts&&B.Sneakers&&!Q.a&&Q.y<0.62)fe*=0.5;if(A.multiplyScalar(fe),m.p.setXYZ(Y,R.x,R.y,R.z),m.n.setXYZ(Y,C.x,C.y,C.z),m.d.setXYZ(Y,A.x,A.y,A.z),m.m.setXYZ(Y,..._.extra(Q)),c)m.tone.setXYZ(Y,...Q.rgb);let pe=[...ee].sort((xe,Ne)=>Ne[1]-xe[1]).slice(0,4),Ge=pe.reduce((xe,Ne)=>xe+Ne[1],0);for(let xe=0;xe<4;xe++)m.j.setComponent(Y,xe,pe[xe]?.[0]??0),m.w.setComponent(Y,xe,(pe[xe]?.[1]??0)/Ge);Y++}for(let Q of Object.values(m))Q.needsUpdate=!0;S.instanceCount=Y*E}let D=new Me(-1,0,0);function G(B){if(D.equals(B))return;D.copy(B),_.tint(B)}return{hair:y,dress:N,tint:G,strands:b.length}}var{clamp:s0,smoothstep:r0}=It,jt=(e,t,n)=>e<t?r0(n,e,t):1-r0(n,t,e);function hM(e){let t=new DataView(e).getUint32(0,!0),{vertices:n,indices:i,bones:s}=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t))),r=4+t;function o(c,h){let u=new c(e,r,h);return r+=u.byteLength,u}let a=new At;a.setAttribute("position",new mt(o(Float32Array,3*n),3)),a.setAttribute("skinIndex",new mt(o(Uint8Array,4*n),4)),a.setAttribute("skinWeight",new mt(Float32Array.from(o(Uint8Array,4*n),(c)=>c/255),4));let l=o(Uint8Array,4*n);return a.setIndex(new mt(o(Uint32Array,i),1)),a.computeVertexNormals(),{g:a,marks:l,bones:s}}function uM(e,t,n,i,s){let r=(u,d)=>Math.exp(-(((t-u)/d)**2)),o=Math.abs(e),a=jt(1.15,1.32,t),l=(s.Hoodie?0:a)+(s.Shorts?0:1-a),c=(0.19*r(1.08,0.38)+0.045*r(1.72,0.24)+0.05*jt(0.78,0.6,t))*jt(0.27,0.41,t),h=1-0.62*jt(0.27,0.1,o)*jt(0.98,0.76,t);return c*h*(1-n)*l+0.056*Math.max(0,n-i)*jt(0.6,0.9,o)*(s.Hoodie?0:1)}var dM=[["clav","spine","sh"],["elbow","sh","el"],["wrist","el","ha"],["hipBend","spine","thigh"],["kneeBend","thigh","shin"],["ankleBend","shin","foot"]];function fM(e,t){let n=new Wt,i=new Ot({color:t,roughness:0.3,clearcoat:0.4}),s=e==="L"?1:-1,r=Math.cos(0.22),o=Math.sin(0.22);for(let a of[-1,0,1]){let l=new ls(1,16,11),c=l.attributes.position;for(let u=0;u<c.count;u++){let d=Math.max(0,c.getZ(u)),f=1-0.3*d,_=c.getX(u)*0.036*f+a*0.1754,x=c.getZ(u)*0.062*f+0.475-0.07*Math.abs(a);c.setXYZ(u,s*(_*r+x*o+0.37),c.getY(u)*0.03-0.02*d*d+0.122,0.14-_*o+x*r)}if(s<0){let u=l.index.array;for(let d=0;d<u.length;d+=3)[u[d],u[d+1]]=[u[d+1],u[d]]}l.computeVertexNormals();let h=new nt(l,i);h.castShadow=h.receiveShadow=!0,h.frustumCulled=!1,n.add(h)}return n}function o0(e,t,{meshes:n,hood:i,strings:s,pairs:r,B:o,root:a,coat:l,plumage:c,phone:h}){let{g:u,marks:d,bones:f}=hM(t),_=n.skin,x=_.skeleton,p=new Map(x.bones.map((Y,Q)=>[Y.name,[Y,x.boneInverses[Q]]])),g=[],v=[],b={L:0,R:0};for(let[Y,Q]of[["L",0.36],["R",-0.36]]){let ee=function(Vt,k,qt=0){let yt=new Fi;return yt.name=Vt+Y,a.add(yt),p.set(yt.name,[yt,new Ee().makeTranslation(-Q,-k,-qt)]),yt},rn=function(Vt,k,qt){xe.subVectors(qt,k),Vt.position.copy(k),Vt.scale.y=xe.length()/0.3,Vt.quaternion.setFromUnitVectors(Ne,xe.normalize()),Vt.updateMatrixWorld(!0)},H=ee("thigh",1.02),he=ee("shin",0.72),de=ee("toes",0.15,0.23),fe=new I,pe=fe.clone(),Ge=fe.clone(),xe=fe.clone(),Ne=new I(0,-1,0),je=new I,ze=fe.clone(),Qe=new wt,Yt=new wt,Ht=new Ee,Ln=p.get("spine")[1],Ut=p.get("foot"+Y)[1],Jt=o["foot"+Y];g.push((Vt)=>{Ht.multiplyMatrices(Vt,o.spine.matrixWorld).multiply(Ln),fe.set(Q,1.02,0).applyMatrix4(Ht),je.set(0,0,1).transformDirection(Ht),Ht.multiplyMatrices(Vt,Jt.matrixWorld).multiply(Ut),pe.set(Q,0.42,0).applyMatrix4(Ht);let k=fe.distanceTo(pe);Ge.lerpVectors(fe,pe,0.5).addScaledVector(je,s0(0.046+(0.79-k)*0.62,0.018,0.21)),rn(H,fe,Ge),rn(he,Ge,pe),de.position.copy(ze.set(Q,0.15,0.23).applyMatrix4(Ht)),Qe.setFromRotationMatrix(Ht),de.quaternion.copy(Qe).multiply(Yt.setFromAxisAngle(xe.set(1,0,0),s0((0.78-k)*0.49,0,0.14)-b[Y])),de.updateMatrixWorld(!0)});let Qt=fM(Y,e==="Dash"?5913126:5125930);Qt.position.set(-Q,-0.15,-0.23),de.add(Qt),v.push(Qt)}for(let[Y,Q,ee]of[...["L","R"].flatMap((H)=>dM.map(([he,de,fe])=>[he+H,de==="spine"?de:de+H,fe+H])),["neck","spine","head"]]){let[H,he]=p.get(Q),[de,fe]=p.get(ee),pe=new I().setFromMatrixPosition(fe.clone().invert()),Ge=new Fi;Ge.name=Y,a.add(Ge),p.set(Y,[Ge,new Ee().makeTranslation(-pe.x,-pe.y,-pe.z)]);let xe=new Ee,Ne=new I,je=new wt,ze=new Ee;g.push((Qe)=>{xe.multiplyMatrices(Qe,H.matrixWorld).multiply(he),Ne.copy(pe).applyMatrix4(xe),je.setFromRotationMatrix(ze.extractRotation(xe)),xe.multiplyMatrices(Qe,de.matrixWorld).multiply(fe),Ge.position.copy(pe).applyMatrix4(xe).lerp(Ne,0.5),Ge.quaternion.setFromRotationMatrix(ze.extractRotation(xe)).slerp(je,0.5),Ge.updateMatrixWorld(!0)})}let S=f.map((Y)=>p.get(Y)),E=new as(S.map((Y)=>Y[0]),S.map((Y)=>Y[1])),M=_.material.clone();M.vertexColors=!0,M.color.set(16777215);let m=new As(u,M);m.name=e+" | Body",m.frustumCulled=!1,m.castShadow=m.receiveShadow=!0,m.bind(E,_.bindMatrix),m.normalizeSkinWeights(),_.parent.add(m),_.visible=!1,n.leg.visible=!1;let y=new mt(new Float32Array(d.length/4*3),3);u.setAttribute("color",y);let R=new Me(0);function C(){if(R.equals(_.material.color))return;R.copy(_.material.color);let Y=R.clone().lerp(new Me(16774878),0.54),Q=new Me(15763996),ee=new Me(0.06,0.005,0.009),H=new Me;for(let he=0;he<y.count;he++)H.copy(R).lerp(Y,d[he*4]/255).multiplyScalar(0.5+0.42*Math.min(1,D[he]*2)).lerp(Q,d[he*4+1]/255).lerp(ee,d[he*4+2]/255),y.setXYZ(he,H.r,H.g,H.b);y.needsUpdate=!0}let A=u.attributes.position.array.slice(),F=u.attributes.normal.array.slice(),N=new Float32Array(d.length/4),D=N.slice();for(let Y=0;Y<N.length;Y++)for(let Q=0;Q<4;Q++){let ee=f[u.attributes.skinIndex.getComponent(Y,Q)],H=u.attributes.skinWeight.getComponent(Y,Q);if(/^(sh|el|ha|f|elbow|wrist)[LR]/.test(ee))N[Y]+=H;if(/^(ha|f)[LR]/.test(ee))D[Y]+=H;if(/^clav/.test(ee))N[Y]+=H/2;if(/^wrist/.test(ee))D[Y]+=H/2}let G={Hoodie:[n.hoodie,n.pocket,n.sleeve,n.rib,i.mesh,...s.map((Y)=>Y.group)],Shorts:[n.shorts,n.thread,n.metal]},B={Hoodie:!0,Shorts:!0,Sneakers:!0},O=0,Z=null;function V(Y,Q){if(B[Y]=Q,v.forEach((H)=>H.visible=!B.Sneakers),Y==="Sneakers")r.forEach((H,he)=>H.parts.forEach((de)=>de.visible=Q&&he===O));else G[Y].forEach((H)=>{if(H)H.visible=Q});let ee=u.attributes.position;for(let H=0;H<ee.count;H++){let he=A[3*H],de=A[3*H+1],fe=A[3*H+2],pe=uM(he,de,N[H],D[H],B);if(he+=F[3*H]*pe,de+=F[3*H+1]*pe,fe+=F[3*H+2]*pe,B.Shorts)fe*=1-0.1*jt(1.18,0.86,de)*jt(0.62,0.83,de),de+=0.159*jt(0.245,0.06,Math.abs(he))*jt(1.14,0.75,de);if(B.Sneakers){let Ge=jt(0.43,0.36,de);he=Math.sign(he)*(0.37+(Math.abs(he)-0.37)*(1-0.5*Ge)),de+=0.145*jt(0.403,0.05,de)*(0.76+0.24*jt(0.34,-0.03,fe)),de=It.lerp(de,0.215+(A[3*H+1]-0.1)*0.22,Ge*jt(-0.02,0.16,fe)),fe-=0.17*jt(0.19,0.55,fe)*Ge}ee.setXYZ(H,he,de,fe)}ee.needsUpdate=!0,u.computeVertexNormals(),Z?.dress(B)}for(let[Y,Q]of Object.entries(n)){let ee=["shorts","metal","thread"].includes(Y);if(!ee&&!["sole","white","lace"].includes(Y))continue;let{position:H,skinIndex:he,skinWeight:de}=Q.geometry.attributes;for(let fe=0;fe<H.count;fe++){let pe=H.getX(fe),Ge=H.getY(fe),xe=H.getZ(fe),Ne=pe>0?"L":"R",je=(ze)=>f.indexOf(ze);if(ee){let ze=jt(1.01,0.56,Ge),Qe=0.53*jt(0.81,0.43,Ge);he.setXYZW(fe,je("spine"),je("thigh"+Ne),je("shin"+Ne),0),de.setXYZW(fe,1-ze,ze*(1-Qe),ze*Qe,0),H.setY(fe,Ge-0.068*jt(0.86,0.74,Ge)*jt(0.205,0.03,Math.abs(pe)))}else{let ze=(xe-0.14)*Math.cos(0.22)+(Math.abs(pe)-0.37)*Math.sin(0.22),Qe=jt(0.08,0.3,ze)*jt(0.4,0.22,Ge);if(he.setXYZW(fe,je("foot"+Ne),je("toes"+Ne),0,0),de.setXYZW(fe,1-Qe,Qe,0,0),Y==="white")H.setY(fe,Ge+0.036*jt(0.04,0.26,ze)*jt(0.12,0.215,Ge))}}Q.bind(E,Q.bindMatrix)}Z=i0({name:e,body:m,neutral:A,arm:N,hand:D,coat:l,plumage:c,phone:h}),V("Sneakers",!0);let re=new Ee;return{state:B,set:V,body:m,roll:b,neutral:A,wear(Y){O=Y,V("Sneakers",B.Sneakers)},update(){re.copy(a.matrixWorld).invert(),g.forEach((Y)=>Y(re)),C(),Z.tint(_.material.color)}}}var{clamp:co,smoothstep:D2}=It;var pM=new I(1,0,0);class ho{constructor(e,t){Object.assign(this,{k:e,c:t,x:null,v:[0,0,0]})}to(e,t){if(!this.x)this.x=[...e];let n=Math.max(1,Math.ceil(t*120)),i=t/n;for(let s=0;s<n;s++)e.forEach((r,o)=>{this.v[o]+=((r-this.x[o])*this.k-this.v[o]*this.c)*i,this.x[o]+=this.v[o]*i});return this.x}}function $u(e,t){if(t.copy(e.homeQ).invert().multiply(e.quaternion),t.w<0)t.set(-t.x,-t.y,-t.z,-t.w);let n=Math.hypot(t.x,t.y,t.z),i=n>0.0000001?2*Math.atan2(n,t.w)/n:2;return[t.x*i,t.y*i,t.z*i]}function a0(){let e=new wt,t=new I,n=new ho(185,16.5),i=new ho(200,26),s=new ho(160,20),r=null,o=null,a=[0,0],l=[0,0],c=0,h=-9,u={outfit:null,bare:null,step({dt:d,clock:f,B:_,face:x,floor:p}){if(!d)return;let g=$u(_.head,e),v=$u(_.spine,e),b=1/(30*d),S=r?(g[1]-r[1])*b:0,E=v.map((D,G)=>o?(D-o[G])*b:0);r=g,o=v;let M=0.55*Math.abs(i.to([S],d)[0]),m=s.to(E,d),y=[g[0]*1.12+M,g[1],g[2]*1.35-0.2*g[1]].map((D,G)=>D-1.1*m[G]),R=n.to(y,d),C=Math.hypot(...R);if(_.head.quaternion.copy(_.head.homeQ).multiply(e.setFromAxisAngle(t.set(...R).multiplyScalar(1/Math.max(C,0.0000001)),C)),f>c)c=f+0.5+Math.random()*1.2,l=[(Math.random()-0.5)*0.07,(Math.random()-0.5)*0.04];let A=Math.exp(-d*38),F=[0.6*(g[1]-R[1])+l[0],0.45*(R[0]-g[0])+l[1]];if(x.gaze.x=co(x.gaze.x+F[0]-a[0]*A,-0.56,0.56),x.gaze.y=co(x.gaze.y+F[1]-a[1]*A,-0.4,0.4),a=F,Math.abs(S)>0.024&&f-h>1.5)h=f,x.blinkAt=Math.min(x.blinkAt,f);let N=u.outfit;for(let D of["L","R"]){let G=_["foot"+D],[B]=$u(G,e),O=0.75*B*co((0.42-Math.abs(B))/0.16,0,1);G.quaternion.multiply(e.setFromAxisAngle(pM,O));let Z=N&&!N.state.Sneakers,V=B+O;if(N)N.roll[D]=Z?co(0.75*V,-0.12,0.5):0;G.position.y+=(Z?(V>0?u.ball:u.sole)(V):p(V))-p(B)}}};return u}function l0(e,t,n){let{body:i,neutral:s}=n.outfit=e.wardrobe,r=matchMedia("(max-width:790px)").matches,o=[];for(let a=0;a<s.length;a+=3)if(s[a+1]<0.21)o.push([s[a+1],s[a+2]]);n.sole=xa(o),n.ball=xa(o.filter((a)=>a[1]<0.3)),(t?gM:mM)(e,r)}function mM(e,t){let{nodes:n}=e.variant,i=n.Plumage.children.find((l)=>l.material?.isShaderMaterial),s=new dn({color:new Me(0.045,0.012,0.005),roughness:0.6});for(let l of["L","R"])for(let[c,h]of[["LidUpper",1],["LidLower",-1]]){let u=n[c+l],d=h>0?0.254:0.251,f=t?700:4200,_=[],x=[],p=[],g=new I,v=new I;while(_.length<3*f){let N=0.003/d+Math.random()*(1-0.003/d),D=Math.random()*Math.PI*2,G=Math.sqrt(1-N*N);if(g.set(G*Math.cos(D),h*N,G*Math.sin(D)),g.z<-0.4)continue;v.set((Math.random()-0.5)*0.35,-1+(Math.random()-0.5)*0.35,0.15+(Math.random()-0.5)*0.35),v.addScaledVector(g,-v.dot(g)).normalize().addScaledVector(g,0.42).normalize().multiplyScalar(0.034+0.026*Math.random()),_.push(g.x*d,g.y*d,g.z*d),x.push(g.x,g.y,g.z),p.push(v.x,v.y,v.z)}let b=new li;b.setAttribute("position",i.geometry.attributes.position),b.setIndex(i.geometry.index);let S=t?1:2;for(let[N,D]of[["p",_],["n",x],["d",p]])b.setAttribute(N,new Mn(new Float32Array(D),3,!1,S));b.instanceCount=f*S;let E=i.material.clone();Object.assign(E.uniforms,i.material.uniforms,{colour:{value:u.material.color},local:{value:new Ee},bolt:{value:0},width:{value:t?0.006:0.0034}});let M=new nt(b,E);if(M.frustumCulled=!1,M.onBeforeRender=()=>E.uniforms.local.value.copy(n.DashFace.parent.parent.matrixWorld).invert().multiply(u.matrixWorld),u.add(M),h<0)continue;let m=41,y=8,R=[],C=[];for(let N=0;N<m;N++){let D=0.12+(Math.PI-0.24)*N/(m-1),G=0.0035+0.0065*Math.sin(D)**0.7;for(let B=0;B<y;B++){let O=B/y*Math.PI*2,Z=d+0.01+G*Math.cos(O);if(R.push(Math.cos(D)*Z,G*Math.sin(O)+0.002,Math.sin(D)*Z),N<m-1){let V=N*y+B,re=N*y+(B+1)%y;C.push(V,V+y,re,re,V+y,re+y)}}}let A=new At;A.setAttribute("position",new ot(R,3)),A.setIndex(C),A.computeVertexNormals();let F=new nt(A,s);s.side=xt,F.frustumCulled=!1,u.add(F)}let r={L:{value:0},R:{value:0}},o={L:new ho(330,20),R:new ho(330,20)};for(let l of["L","R"]){let c=n["Arch"+l];c.geometry.computeBoundingBox();let{min:h,max:u}=c.geometry.boundingBox,d=(h.x+u.x)/2,f=(u.x-h.x)/2,_=(p)=>`uBend*.060*(.42-pow((${p}.x-(${d.toFixed(4)}))/${f.toFixed(4)},2.))`,x=c.material=c.material.clone();x.onBeforeCompile=(p)=>{p.uniforms.uBend=r[l],p.vertexShader=`uniform float uBend;
`+p.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=${_("position")};`)},x.customProgramCacheKey=()=>"arch"+l;for(let p of c.children)if(p.material?.isShaderMaterial)p.material.uniforms.uBend=r[l],p.material.uniforms.colour={value:c.material.color},p.material.vertexShader=`uniform float uBend;
`+p.material.vertexShader.replace("vec3 pos=p+",`vec3 pos=p+vec3(0.,${_("p")},0.)+`),p.material.needsUpdate=!0}let a=e.variant.update;e.variant.update=(l,...c)=>{a(l,...c);let h=n.LookL.rotation.x;for(let u of["L","R"]){let d=n["Upper"+u],f=n["Lower"+u],_=d.rotation.x>=f.rotation.x-0.01,x=(b)=>Math.min(1,Math.abs(b)/0.8);if(d.rotation.x+=0.42*h*x(d.rotation.x),f.rotation.x+=0.3*h*x(f.rotation.x),_)d.rotation.x=Math.max(d.rotation.x,f.rotation.x+0.03);let p=n["Brow"+u],g=p.position.y-0.43,v=l?o[u].to([g*1.25-0.05*h],l)[0]:g;p.position.y+=v-g,p.position.z-=0.58*(v-g),r[u].value=co(v*13+0.1,-1,1)}}}function gM(e,t){let{face:n}=e;for(let M of n.eyes){let m=M.group.children[0].material,y=m.onBeforeCompile;m.onBeforeCompile=(R)=>{y(R),R.fragmentShader=R.fragmentShader.replace("mix(vec3(.060, .022, .010), vec3(.30, .125, .045)","mix(vec3(.008, .050, .20), vec3(.030, .26, .74)").replace("iris += vec3(.34, .16, .05)","iris += vec3(.05, .20, .34)")},m.customProgramCacheKey=()=>"eyeball-blue"}let i=[[n.brows.c0,[0.001,0.028,0.115]],[n.brows.c1,[0.003,0.1,0.35]]];for(let[M,m]of i){for(let y=0;y<M.count;y++)M.setXYZ(y,...m);M.needsUpdate=!0}let s=[(M)=>{for(let[m,y]of i){let R=y[2]*1.2;for(let C=0;C<m.count;C++)m.setXYZ(C,...M?[M.r*R,M.g*R,M.b*R]:y);m.needsUpdate=!0}}],r=e.meshes.skin.material.color,o=r.clone(),a=r.clone(),l=n.eyes.flatMap((M)=>M.lids.map((m)=>[m.g.attributes.color,m.g.attributes.color.array.slice()])),c=()=>{if(a.equals(r))return;a.copy(r);let M=a.equals(o)?null:a.clone().multiplyScalar(1.4285714285714286);s.forEach((m)=>m(M)),l.forEach(([m,y])=>{for(let R=0;R<y.length;R+=3){let C=1.1*y[R+2];M?m.setXYZ(R/3,M.r*C,M.g*C,M.b*C):m.setXYZ(R/3,y[R],y[R+1],y[R+2])}m.needsUpdate=!0})},h=new At;h.setAttribute("position",new ot([-0.1,0,0,0.1,0,0,-0.36,0.38,0.03,0.36,0.38,0.03,-0.26,0.76,0.02,0.26,0.76,0.02,0,1,0],3)),h.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]),h.computeVertexNormals();let u=31,d=8,f=new dn({roughness:0.86,side:xt,envMapIntensity:0.7}),_=n.eyes.flatMap((M)=>M.lids.map((m)=>{let y=[],R=t?5:8,C=t?13:23;for(let D=0;D<R;D++)for(let G=0;G<C;G++)y.push({r:(D+0.5)/R*d,c:co((G+0.5*(D%2)+0.25+0.35*Math.random())/C,0,1)*30,len:0.046+0.02*Math.random()});let A=new Rs(h,f,y.length),F=new Me;A.frustumCulled=!1,A.receiveShadow=!0;let N=y.map(()=>0.72+0.5*Math.random());return s.push((D)=>{N.forEach((G,B)=>A.setColorAt(B,D?F.copy(D).multiplyScalar(G):F.setRGB(0.012,0.3,0.74).multiplyScalar(G))),A.instanceColor.needsUpdate=!0}),s.at(-1)(null),M.group.add(A),{lid:m,spots:y,mesh:A}})),x=new I,p=x.clone(),g=x.clone(),v=x.clone(),b=x.clone(),S=new Ee,E=n.draw.bind(n);n.draw=(...M)=>{E(...M),c();for(let{lid:m,spots:y,mesh:R}of _){let C=m.g.attributes.position.array,A=(F,N,D)=>D.fromArray(C,3*(F*u+N));y.forEach((F,N)=>{let D=Math.floor(F.r),G=Math.min(29,Math.floor(F.c)),B=F.r-D,O=F.c-G;A(D,G,x).lerp(A(D+1,G,p),B).lerp(A(D,G+1,v).lerp(A(D+1,G+1,p),B),O),g.copy(x).normalize(),v.set(0,-1,0.15).addScaledVector(g,-(-g.y+0.15*g.z)).normalize().addScaledVector(g,0.16).normalize();let Z=m.top>0?Math.min(1,(d+0.6-F.r)/3+0.25):1;b.crossVectors(v,g).normalize(),g.crossVectors(b,v);let V=F.len*Z;S.makeBasis(b.multiplyScalar(V),v.multiplyScalar(V),g.multiplyScalar(V)).setPosition(x.addScaledVector(g,0.02)),R.setMatrixAt(N,S)}),R.instanceMatrix.needsUpdate=!0}}}var Lt=(e,t)=>`<path d="${e}" fill="${t}"/>`,Ue=(e,t,n)=>`<path d="${e}" fill="none" stroke="${t}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"/>`,Ke=(e,t,n,i)=>`<circle cx="${e}" cy="${t}" r="${n}" fill="${i}"/>`,fr=(e,t,n,i,s,r=0)=>`<ellipse cx="${e}" cy="${t}" rx="${n}" ry="${i}" fill="${s}"${r?` transform="rotate(${r} ${e} ${t})"`:""}/>`,Sn=(e,t,n,i,s,r)=>`<rect x="${e}" y="${t}" width="${n}" height="${i}" rx="${s}" fill="${r}"/>`,Vi=(e,t,n,i)=>Array.from({length:e},(s,r)=>`<g transform="rotate(${r*360/e} ${t} ${n})">${i}</g>`).join(""),Gi=(e,t,n,i)=>Lt(`M${e} ${t-n}l${n*0.28} ${n*0.72}l${n*0.72} ${n*0.28}l${-n*0.72} ${n*0.28}l${-n*0.28} ${n*0.72}l${-n*0.28} ${-n*0.72}l${-n*0.72} ${-n*0.28}l${n*0.72} ${-n*0.28}z`,i),ps="#15141a",Yu=[["Sky","#2ea7f2","#b5e61d","#ffd23f"],["Coral","#ff6a55","#1f3b73","#ffd9c9"],["Mint","#1fbf90","#ff8f1f","#d2fbe9"],["Grape","#8a55f0","#ffd23f","#e2d5ff"],["Sunny","#ffc21a","#e8432f","#fff0b0"],["Berry","#ec4b93","#0f8f9c","#ffd3e4"],["Ocean","#2353d8","#ff7a59","#c9dcff"],["Tangerine","#ff8c1a","#7a3be8","#ffe3bf"],["Forest","#2f8f4a","#ffd23f","#d9f3c0"],["Lilac","#bd93fb","#33107a","#f0e6ff"],["Night","#3f3f5c","#ff5d8f","#d3d3e8"],["Snow","#f3f5fa","#e8432f","#8fd0ff"]],_M=Yu.map((e,t)=>t===0?["Flame","#ff6d12","#73c21e","#ffdc7a"]:t===7?Yu[0]:e),f0=(e)=>e?Yu:_M;var xM={"straw-hat":()=>Lt("M58 52C58 14 74 2 100 2S142 14 142 52z","#ffd97a")+Lt("M57 38C80 48 120 48 143 38V54C120 62 80 62 57 54z","#e8432f")+fr(100,56,78,13,"#ffc83d")+Ue("M68 24C88 31 112 31 132 24M72 13C90 19 110 19 128 13","#e3b04c",3.5)+Ue("M34 57C62 66 138 66 166 57","#d68f12",3.5)+Ue("M66 52C84 56 116 56 134 52","#e39a10",3)+Vi(6,128,45,fr(128,37,4.5,6.5,"#fff"))+Ke(128,45,4.5,"#ffb400"),bow:()=>`<g transform="rotate(16 140 48)">${Lt("M140 48L112 28C104 24 100 32 100 48S104 72 112 68zM140 48L168 28C176 24 180 32 180 48S176 72 168 68z","#ff5d8f")}${Ue("M126 42L112 36M126 54L112 60M154 42L168 36M154 54L168 60","#d43372",4.5)+Ue("M106 32C104 36 103 41 103 46","#ffc2d6",5)+Ue("M160 40L169 34","#ffc2d6",5)}${Sn(130,38,20,20,8,"#c92762")+Ue("M136 43V51","#ff8fb3",4)}</g>`,"cricket-cap":()=>Lt("M46 64C44 24 70 6 102 6S156 26 154 64C122 52 78 52 46 64z","#1d4fd8")+Lt("M40 66C70 48 126 46 176 62C186 68 180 78 168 76C130 66 80 66 44 74z","#12348f")+Ke(101,7,6,"#ffd23f")+Gi(100,34,13,"#ffd23f")+Ue("M98 11C84 20 74 34 70 52M104 11C118 20 128 34 131 51","#12348f",3.5)+Ue("M57 38C60 29 66 22 74 17","#86a5ff",5.5)+Ue("M52 69C86 55 134 54 168 67","#6f8fe8",3),headphones:()=>Ue("M34 104C26 14 174 14 166 104","#23232e",13)+Sn(18,84,28,52,13,"#ff5d49")+Sn(154,84,28,52,13,"#ff5d49")+Ue("M62 39C84 26 116 26 138 39","#5d5d78",6)+Sn(36,92,11,36,5,"#b3261a")+Sn(153,92,11,36,5,"#b3261a")+Ue("M25 94V108M175 94V108","#ffb3a6",5)+Ke(40,79,4,"#ffd23f")+Ke(160,79,4,"#ffd23f"),hibiscus:()=>Lt("M136 62C118 58 106 70 104 88C122 92 138 84 142 70z","#1f9a5a")+Ue("M112 82C120 76 128 71 134 68","#0e6b3b",3)+Vi(5,144,50,fr(144,30,14,20,"#ff3d6e"))+Ke(144,50,9,"#a80f3c")+Ue("M146 48L162 34","#ffd23f",5)+Vi(5,144,50,Ue("M144 40V25M144 33L139 27M144 33L149 27","#b8184a",2.6))+Ke(144,50,7,"#7d0a2b")+Ue("M146 48L162 34","#ffd23f",5)+Ke(165,35,3.5,"#fff0a8")+Ke(163,29,3.5,"#fff0a8")+Ke(158,30,3.5,"#fff0a8"),helmet:()=>Lt("M30 92C28 34 58 10 100 10S172 34 170 92L152 78C130 62 70 62 48 78z","#5b4be8")+Lt("M88 11h24l4 52c-10-2-22-2-32 0z","#ffd23f")+Ue("M42 70C74 52 126 52 158 70","#33248f",7)+Ue("M66 26C60 33 57 40 56 47M134 26C140 33 143 40 144 47","#33248f",6)+Ue("M40 58C44 45 50 37 57 31","#b0a6ff",6)+Ue("M100 18V40","#e09a00",3.5)+Ke(44,80,5,"#ffd23f")+Ke(156,80,5,"#ffd23f"),"top-hat":()=>Lt("M62 50L56-14C80-22 120-22 144-14L138 50z","#23232e")+Lt("M60 28C84 36 116 36 140 28L138 50H62z","#e8432f")+fr(100,52,66,11,"#15141a")+fr(100,-15,43,5.5,"#4b4b60")+Ue("M69 0L72 22","#67677f",6)+Sn(88,28,24,19,4,"#ffd23f")+Sn(94,34,12,7,2,"#a8281a")+Ue("M42 53C68 62 132 62 158 53","#4b4b60",3.5),"graduation-cap":()=>Lt("M58 34h84v28c-24-12-60-12-84 0z","#15141a")+Lt("M100-8L186 24L100 54L14 24z","#2b2b3a")+Ue("M100 24L160 34V66","#ffd23f",5)+Sn(153,62,14,20,5,"#ffd23f")+Ue("M26 26L100 50L174 26","#5a5a78",3.5)+Ue("M62 10L92 0","#77779a",5)+Ke(100,24,6,"#ffd23f")+Ue("M157 71V80M163 71V80","#c98a00",2.5)+Sn(154,60,12,6,3,"#e8432f")+Ue("M66 50V56","#4b4b60",4),crown:()=>Lt("M52 58L42 6L74 28L100-8L126 28L158 6L148 58C120 48 80 48 52 58z","#ffc21a")+Ke(100,29,7,"#e8432f")+Ke(70,36,5,"#1f6bff")+Ke(130,36,5,"#1f6bff")+Ke(42,5,6,"#ffe58a")+Ke(100,-9,6,"#ffe58a")+Ke(158,5,6,"#ffe58a")+Lt("M50 47C80 37 120 37 150 47L148 58C120 48 80 48 52 58z","#e08e00")+Ue("M51 22L56 38","#fff3b8",5)+Ue("M74 33L98 1M126 33L102 1","#ffe27a",3.5)+Ke(98,26,2.5,"#fff")+Ke(68,34,2,"#fff")+Ke(128,34,2,"#fff")+[66,83,100,117,134].map((e,t)=>Ke(e,[49,46,45,46,49][t],3,"#ffe58a")).join("")};Object.assign(xM,{"party-hat":()=>Lt("M100-20L142 54C114 44 86 44 58 54z","#7a3be8")+Lt("M88 2L112 1L120 16L78 24zM70 34L125 26L134 42L62 48z","#ffd23f")+Lt("M58 54C86 44 114 44 142 54L140 62C114 54 86 54 60 62z","#ff5d8f")+Vi(8,100,-16,Ue("M100-16V-27","#ff5d8f",7))+Ke(98,-4,3.5,"#fff")+Ke(106,22,4,"#fff")+Ke(80,34,4,"#fff")+Ke(126,46,4,"#fff")+Ue("M80 30L88 12","#ffffff70",4.5)+Ue("M66 56C88 49 112 49 134 56","#ffc2d6",3.5),beanie:()=>Lt("M42 62C42 20 66 4 100 4S158 20 158 62z","#1fbf90")+Ue("M72 18C64 30 62 42 62 56M100 10V54M128 18C136 30 138 42 138 56","#148a67",6)+Sn(34,48,132,24,12,"#f3f5fa")+Ke(100,0,15,"#f3f5fa")+Ue("M52 38C56 26 63 18 72 13","#7fe6c6",6)+Ue("M48 54V67M63 54V67M78 54V67M93 54V67M108 54V67M123 54V67M138 54V67M152 54V67","#c3c9dc",4.5)+Ue("M91-4C93-8 97-10 101-10M108 5C111 3 112 0 112-3","#c3c9dc",4),"chef-hat":()=>Ke(66,14,26,"#fff")+Ke(134,14,26,"#fff")+Ke(100,2,32,"#fff")+Lt("M58 18h84l-4 40C114 50 86 50 62 58z","#fff")+Lt("M62 42C86 34 114 34 138 42L137 60C114 52 86 52 63 60z","#d9dce8")+Ue("M76 40C78 32 78 26 76 20M100 36V16M124 40C122 32 122 26 124 20","#ccd1e2",4.5)+Ue("M50 28C44 24 42 16 45 8M150 28C156 24 158 16 155 8M84-14C90-20 98-22 106-21","#ccd1e2",4.5)+Ue("M68 53C88 47 112 47 132 53","#b3bad0",3.5),propeller:()=>Lt("M46 62C46 26 68 10 100 10S154 26 154 62C120 50 80 50 46 62z","#e8432f")+Lt("M80 54C78 32 86 16 100 10C114 16 122 32 120 54C106 51 94 51 80 54z","#ffd23f")+Ue("M100 10V-6","#23232e",6)+fr(76,-8,26,8,"#1d4fd8",8)+fr(124,-8,26,8,"#1fbf90",-8)+Ke(100,-8,6,"#23232e")+Ue("M56 44C58 34 64 26 72 20","#ff9d8a",5.5)+Ue("M96 18C89 26 87 38 88 48M104 18C111 26 113 38 112 48","#e09a00",3)+Ue("M60-12L78-10M124-10L140-12","#ffffff80",4)+Ke(98,-10,2,"#fff")+Ue("M52 60C82 49 118 49 148 60","#a8281a",4)});var yM=(e,t=9)=>`<rect x="40" y="70" width="55" height="52" rx="19" fill="none" stroke="${e}" stroke-width="${t}"/><rect x="105" y="70" width="55" height="52" rx="19" fill="none" stroke="${e}" stroke-width="${t}"/>`+Ue("M95 90h10",e,t)+Ue("M38 88L30 84M162 88L170 84",e,t),vM={plain:()=>yM(ps),glasses:(e)=>[68,132].map((t)=>`<circle cx="${t}" cy="96" r="29" fill="none" stroke="${ps}" stroke-width="8"/>`).join("")+Ue("M97 92h6",ps,8)+Ue("M38 90L30 86M162 90L170 86",ps,8)+[68,132].map((t)=>(e?Ke(t,96,26,"#bfe6ff50"):"")+Ue(`M${t-14} 88L${t-6} 80`,"#ffffffc0",5)).join("")+Ke(41,91,3.5,"#ffd23f")+Ke(159,91,3.5,"#ffd23f"),sunglasses:()=>Lt("M32 74H168V84C168 112 158 126 134 126C114 126 108 108 104 92H96C92 108 86 126 66 126C42 126 32 112 32 84z",ps)+Ue("M52 88L64 86M124 88L136 86","#ffffff90",7)+Ue("M44 102C48 112 56 116 66 116M156 102C152 112 144 116 134 116","#5a5a80",5)+Ue("M66 97L76 94M138 97L148 94","#ffffff50",5)+Ke(38,80,3.5,"#ffd23f")+Ke(162,80,3.5,"#ffd23f"),goggles:(e)=>Ue("M34 96H22M166 96H178","#174a6c",16)+Sn(34,64,132,66,30,"#ffb400")+Sn(44,74,112,46,21,"#c4fff3")+Ue("M52 71C72 68 128 68 148 71","#ffe08a",4)+Ue("M58 88L70 80M66 96L78 86","#ffffff",6)+Ke(42,97,3.5,"#a85f00")+Ke(158,97,3.5,"#a85f00")+Ue("M27 91V101M173 91V101","#5cb8e0",3.5)+(e?"":[70,130].map((t)=>Ke(t,98,13,ps)+Ke(t+4,93,4,"#fff")).join("")),"dive-mask":(e)=>Ue("M30 92H18M170 92H182",ps,14)+Lt("M34 78C34 66 44 60 56 60H144C156 60 166 66 166 78V104C166 124 152 132 138 132C122 132 116 112 100 112S78 132 62 132C48 132 34 124 34 104z","#e8432f")+Lt("M46 80C46 74 50 71 58 71H142C150 71 154 74 154 80V102C154 114 146 120 137 120C126 120 118 101 100 101S74 120 63 120C54 120 46 114 46 102z","#9fe4ff")+Ue("M58 86L72 77M66 95L80 85","#ffffffd0",6)+Ue("M58 65C84 63 116 63 142 65","#ff9d8a",4)+Ue("M88 113C95 108 105 108 112 113","#a8281a",5)+(e?"":[70,130].map((t)=>Ke(t,94,12,ps)+Ke(t+4,89,4,"#fff")).join(""))},c0=(e)=>[68,132].map(e).join("");Object.assign(vM,{"star-glasses":(e)=>c0((t)=>`<path d="M${t} 58l11 23 26 3-19 18 5 25-23-12-23 12 5-25-19-18 26-3z" fill="#ffd23f" stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"/>`+Ue(`M${t-19} 82L${t-9} 80L${t-4} 71`,"#fff3b8",4.5)+(e?Ke(t,97,15,"#7a3be8")+Ue(`M${t-7} 94L${t-1} 88`,"#d8c4ff",4.5):Ke(t,97,15,"#fff")+Ke(t,98,9,ps)+Ke(t+3,94,3,"#fff")))+Ue("M95 90h10","#ffd23f",9),"heart-glasses":()=>c0((e)=>`<path d="M${e} 126C${e-46} 98 ${e-34} 66 ${e-14} 68C${e-6} 69 ${e} 78 ${e} 78S${e+6} 69 ${e+14} 68C${e+34} 66 ${e+46} 98 ${e} 126z" fill="#ff3d6e" stroke="#ff3d6e" stroke-width="7" stroke-linejoin="round"/>`+Ue(`M${e-18} 82l-3 7`,"#ffc2d2",6)+Ue(`M${e+22} 92C${e+18} 102 ${e+10} 110 ${e+2} 116`,"#b8184a",4.5))+Ue("M94 84h12","#ff3d6e",8)});var jn=(e,...t)=>Sn(-20,-20,240,240,0,e)+t.join(""),h0=(e,t)=>Lt("M-4 200V96h34V62h34v52h20V44h38v64h24V74h32v40h26v86z",e)+[[40,76],[40,96],[96,60],[96,80],[116,60],[116,80],[156,90],[156,108],[10,114],[180,128]].map(([n,i])=>Sn(n,i,9,11,2,t)).join(""),MM={spotlight:()=>jn("#ffc93d",Vi(12,100,110,Lt("M100 110L84-60H116z","#ffe08a"))),lagoon:()=>jn("#6fe0d6",Lt("M-4 96c26-16 52-16 78 0s52 16 78 0s30-10 52-4v120H-4z","#34b6d3"),Lt("M-4 134c26-16 52-16 78 0s52 16 78 0s30-10 52-4v80H-4z","#1a8fd1")),sunset:()=>jn("#ff8a5c",Ke(100,96,72,"#ffd23f"),Sn(-4,120,208,90,0,"#7a3be8"),Sn(40,132,120,8,4,"#ffd23f")),skyline:()=>jn("#9ccdf0",h0("#23417f","#ffd23f")),"night-city":()=>jn("#1c1470",Ke(158,40,20,"#ffe58a"),Gi(34,34,10,"#fff"),Gi(90,20,7,"#fff"),h0("#4b3fe0","#ffd23f")),sunrise:()=>jn("#ffd9a0",Ke(100,84,52,"#ff8f1f"),Lt("M-4 200V130L52 60l46 60l40-40l66 70v60z","#0e7a4c")),galaxy:()=>jn("#2a1467",Ke(36,56,24,"#ff6b57"),'<ellipse cx="36" cy="58" rx="40" ry="9" fill="none" stroke="#ffd23f" stroke-width="6" transform="rotate(-18 36 58)"/>',Ke(170,46,14,"#1fc8b4"),Gi(104,22,9,"#fff"),Gi(182,96,8,"#fff"),Gi(12,112,8,"#fff")),"shooting-star":()=>jn("#23417f",Ue("M172 18L196-6M150 26L186-10","#8fb2ff",8),Gi(152,36,26,"#ffd23f"),Gi(30,40,9,"#fff"),Gi(14,96,7,"#fff"),Gi(78,16,7,"#fff")),diwali:()=>jn("#7a1f5c",Vi(12,40,46,Ue("M40 34V16","#ffd23f",5)),Ke(40,46,7,"#fff"),Vi(12,162,40,Ue("M162 30V16","#ff8f1f",5)),Ke(162,40,6,"#fff")),fireworks:()=>jn("#15324f",Vi(10,38,50,Ue("M38 38V18","#ff5d8f",6)),Vi(10,164,44,Ue("M164 32V12","#1fc8b4",6)),Vi(8,100,12,Ue("M100 4V-8","#ffd23f",5)))};Object.assign(MM,{confetti:()=>jn("#ff8fb8",...[[16,26,20,"#ffd23f"],[52,10,60,"#7a3be8"],[96,22,10,"#fff"],[150,14,40,"#1fbf90"],[184,40,75,"#ffd23f"],[20,78,50,"#1fbf90"],[178,90,15,"#7a3be8"],[10,128,30,"#fff"],[190,136,60,"#fff"],[40,48,80,"#fff"],[164,58,5,"#fff"]].map(([e,t,n,i])=>`<rect x="${e-9}" y="${t-5}" width="18" height="10" rx="3" fill="${i}" transform="rotate(${n} ${e} ${t})"/>`)),candy:()=>jn("#c9f5ec",...[0,1,2,3,4,5,6].map((e)=>Ue(`M${-60+e*52} 220L${60+e*52} -20`,"#7fe0cd",22))),rainbow:()=>jn("#bfe6ff",...["#ff5d5d","#ff9a3d","#ffd23f","#3fcf86","#4d8dff","#8a55f0"].map((e,t)=>`<circle cx="100" cy="150" r="${138-t*12}" fill="${e}"/>`),Ke(100,150,66,"#bfe6ff"))});var u0="#c07a0c";var F2=`<g transform="rotate(-24 152 134)">${Sn(136,128,32,13,6,"#ffe0b8")+Sn(146,128,12,13,2,"#f6c48c")+[149,155].map((e)=>Ke(e,132,1.3,u0)+Ke(e,137,1.3,u0)).join("")}</g>`;var d0="M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106h-5C10 96 5 82 3 64l7-6-7.500-2C1 27 8 5 20 2z",O2=`<svg viewBox="0 0 40 130" aria-hidden="true"><path class="edge" d="${d0}"/><path fill="currentColor" d="${d0}"/>
  <path fill="#000" opacity=".17" d="M20 2C32 5 39 24 37.500 50l-7 5 6 3C35 78 30 95 22.500 106H20z"/><path fill="#fff" opacity=".28" d="M20 2C32 5 37 17 37.800 32 32 24 26 20 20 19 14 20 8 24 2.600 33 5 16 11 4 20 2z"/>
  <path fill="none" stroke="#000" opacity=".16" stroke-width="1.600" stroke-linecap="round" d="M20 46 7 36M20 64 9 55M20 82 9 73M20 46l13-10M20 64l10-8M20 82l11-9"/>
  <path fill="none" stroke="#fff" opacity=".75" stroke-width="2.200" stroke-linecap="round" d="M20 22v82"/><path fill="none" stroke="#efe6d2" stroke-width="3.400" stroke-linecap="round" d="M20 104v23"/></svg>`;var ya=(e,t,n)=>e+(t-e)*n,Zu=(e,t,n)=>Math.min(n,Math.max(t,e)),SM=2.6,bM=2.66;function p0(e){let t=e.canvas,n=new I,i=e.walk,s,r,o=0,a=0,l=0,c=0,h=null,u=null,d=0,f=0,_=!1,x=!1,p=()=>!!s,g=()=>{let m=s.getBoundingClientRect();return m.width&&m.height?{left:m.left,top:m.top,width:m.width,height:m.height}:null};function v(){let m=t.parentElement,y=m?.getBoundingClientRect();if(!m?.isConnected||y.width<80||y.height<60)return!1;return s=m,r=g(),t.classList.add("birdOut"),m.parentElement.append(t),t.dataset.s="",e.size(),!0}function b(){if(!s)return;if(t.classList.remove("birdOut"),t.style.animation="none",s.isConnected)s.append(t);if(!s.clientWidth)e.stop();let m=h?.done;if(s=null,a=l=c=0,h=null,S(!1),e.camera.clearViewOffset(),t.dataset.s="",e.size(),u){let y=u;u=null,M.come(y)}else m?.()}function S(m){if(m!==_)_=m,i(m||x)}function E(){let m=performance.now(),y=Zu((m-o)/1000,0,0.05);if(o=m,f+=y,h&&document.querySelector("dialog[open]")){if(!d)h.at=f+0.45;else if(c>0){let Qe=h.all;M.back(),u=Qe}}if(h&&!d&&f>=h.at){if(!p()&&!v()){h=null;return}d=-1,c=h.near}if(!p())return;let R=Math.ceil(y/0.008)||1,C=y/R,A=c>0,F=A?46:34,N=A?10.6:2*Math.sqrt(F);for(let Qe=0;Qe<R;Qe++)l+=((c-a)*F-l*N)*C,a+=l*C;if(!A&&a<0)a=0,l=0;if(S(Math.abs(c-a)>0.1),d<0&&a>0.86*c)d=f,h.arrive?.();if(d>0&&f>d+h.stay)M.back();if(!A&&a<0.004&&Math.abs(l)<0.05)return b();let D=g();if(D)for(let Qe in r)r[Qe]+=(D[Qe]-r[Qe])*(1-Math.exp(-y*14));let G=e.camera,B=e.orbit.target,O=t.clientWidth,Z=t.clientHeight,V=t.getBoundingClientRect(),re=r.width/r.height,Y=re<0.62?14.879999999999999/re:24,Q=Math.tan(Y*Math.PI/360),ee=Zu(a,0,1.15),H=Zu(ee,0,1);n.copy(G.position).sub(B);let he=n.length(),de=r.height/(2*he*Q),fe=Math.max(de*1.25,0.98*Math.min(O,Z*0.62)/SM),pe=de*(fe/de)**ee,Ge=Math.max(3.7,he*de/pe),xe=ya(r.left+r.width/2,O/2,H),Ne=ya(r.top+r.height/2,Z*0.45,H);n.normalize(),n.x=ya(n.x,0,H),n.y=ya(n.y,-0.02,H),n.normalize(),B.y=ya(B.y,bM,H),G.position.copy(B).addScaledVector(n,Ge);let je=pe*2*Ge*Q,ze=je*re;G.fov=Y,G.setViewOffset(ze,je,ze/2-(xe-V.left),je/2-(Ne-V.top),O,Z)}addEventListener("pointerdown",()=>{if(p())M.back()},{passive:!0});let M={tick:E,get rect(){return s?r:null},come(m={}){if(!e.canvas.isConnected)return;let{near:y=0.8,wait:R=0.3,stay:C=0.8,arrive:A,done:F}=m;u=null,o=performance.now(),d=0,h={near:y,stay:C,arrive:A,done:F,at:f+R,all:m}},back(){if(u=null,!p()){h=null;return}c=0,d=d||1,h={...h,stay:1/0}},home(){h=u=null,b()},rate:()=>_?1.55:1,facing:()=>p()?0:0.74,walk(m){x=m,i(m||_)}};return M}function wM({meshes:e,face:t,coat:n,plumage:i,hood:s,strings:r,quills:o,crest:a,looks:l,see:c}){let h=new Wt;for(let y of["Crown","Forelock"])h.add(Object.assign(new Wt,{name:y}));h.position.set(0,2.63,-0.02),h.scale.set(0.75,0.75,0.7),t.group.add(h);let u=sc(h,l),d=a.map((y)=>y.wide);c(0);let f=(y,R,C)=>0.3*y+0.59*R+0.11*C,_=new Me("#1fa4f5"),x=f(_.r,_.g,_.b),p=[n,i].map((y)=>y.geometry.attributes.aC),g=p.map((y)=>y.array.slice()),v=[o.c0,o.c1],b=v.map((y)=>y.array.slice()),S=[e.hoodie,e.sleeve,e.pocket,s.mesh,e.rib,...r.map((y)=>y.group.children[0])],E=[e.skin,e.lid,...S].filter(Boolean).map((y)=>y.material),M=E.map((y)=>[y.color.clone(),y.sheenColor?.clone()]);function m(y,R){if(E.forEach((C,A)=>{if(C.color.copy(M[A][0]),M[A][1])C.sheenColor.copy(M[A][1])}),p.forEach((C,A)=>C.array.set(g[A])),v.forEach((C,A)=>C.array.set(b[A])),y){let C=new Me(y),A=(F,N,D)=>Math.min(1.5,Math.max(0.12,f(F,N,D)/x));p.forEach((F)=>{for(let N=0;N<F.count;N++){let D=A(F.getX(N)**2,F.getY(N)**2,F.getZ(N)**2);F.setXYZ(N,Math.sqrt(Math.min(1,C.r*D)),Math.sqrt(Math.min(1,C.g*D)),Math.sqrt(Math.min(1,C.b*D)))}}),v.forEach((F)=>{let N=F.array;for(let D=0;D<N.length;D+=3){let G=A(N[D],N[D+1],N[D+2]);N[D]=C.r*G,N[D+1]=C.g*G,N[D+2]=C.b*G}});for(let F of[e.skin,e.lid])if(F)F.material.color.copy(C).multiplyScalar(0.7)}if(R)for(let C of S)C.material.color.set(R).multiplyScalar(C===e.rib?0.71:r.some((A)=>A.group.children[0]===C)?0.55:1),C.material.sheenColor?.copy(C.material.color);for(let C of[...p,...v])C.needsUpdate=!0}return{dye:m,hat(y){u.hat(y),a.forEach((R,C)=>{R.wide=fs.head[y]?.hat?0:d[C]})},update:(y)=>u.step(y,s.s)}}var TM=(e,t,n)=>n==="tall"?{from:[-3.51,3.7,17],look:2.84}:n==="head"?{from:[-1.15,3.35,Math.max(7.4,4.4*t/e+3.4)],look:3}:n==="face"?{from:[-1.5,3,Math.max(8.6,5.2*t/e+4.4)],look:2.62}:n||t>420?{from:[-2.6,2.7,12.6],look:2.02}:{from:[-1.7,3.15,Math.max(8.4,5.6*t/e+4.6)],look:2.72};async function EM(e){let t=await fetch("/dash/"+e.toLowerCase()+".body");if(!t.ok)throw Error("No body for "+e);let n=await t.arrayBuffer(),[i,s]=new Uint8Array(n);return i===31&&s===139?new Response(new Blob([n]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():n}async function AM(e,t){let n=t?"Zip":"Dash",i=EM(n),s=a0();i.catch(()=>{});let r=new EventTarget,o=(m)=>r.dispatchEvent(Object.assign(new Event("pointermove"),{clientX:m.clientX,clientY:m.clientY})),a,l,c=!0,h=0,u=0,d,f=(m,y,R)=>{if(d?.rect)({width:m,height:y}=d.rect);if(l=TM(m,y,R),c||!a)a={from:[...l.from],look:l.look},c=!1;return a},_=await i,x=await Wu(document.createElement("canvas"),{pack:e,perform:s.step,wardrobe:(m)=>o0(n,_,m),clear:!0,frame:f,eyes:r,variant:t?wM:Jm,rate:()=>d?.rate()??1,facing:()=>d?.facing()??0.74});if(l0(x,!!t,s),d=p0(x),x.come=d.come,x.back=d.back,x.home=d.home,x.away=()=>!!d.rect,x.walk=d.walk,addEventListener("pointermove",o),x.renderer.debug.checkShaderErrors=!1,x.renderer.shadowMap.type=Ks,await x.renderer.compileAsync(x.scene,x.camera),location.protocol==="http:")await x.addShoes("Low-top","/local/shoes.glb").then(()=>x.wardrobe.wear(x.pairs.length-1),()=>{});let p=new I,g=new I(0,1,0),v=x.variant.update;x.variant.update=(m,...y)=>{if(v(m,...y),!l)return;let R=1-Math.exp(-m*7);l.from.forEach((C,A)=>{a.from[A]+=(C-a.from[A])*R}),a.look+=(l.look-a.look)*R,h+=(u-h)*(1-Math.exp(-m*(u?16:5))),x.camera.position.copy(p.fromArray(a.from).applyAxisAngle(g,-h)),x.orbit.target.set(0,a.look,0),d.tick()},x.snap=()=>{c=!0,h=u=0},x.turn=(m)=>{if(u=m==null?0:u+m,m==null)h=Math.atan2(Math.sin(h),Math.cos(h))};let b=x.meshes.shorts?.material,S=b?.color.clone(),E={upper:x.paintJob.upper,straps:x.paintJob.straps},M;x.dress=(m)=>{if(m===M)return;let y=nc(m),R=M==null?null:nc(M);M=m;let[,C,A]=f0(t)[y.mascot],F=oo[y.hoodie]?.[1],N=(D)=>R?.[D]!==y[D];if(N("mascot")||N("hoodie"))t?x.variant.dye(y.mascot&&C,F??(y.mascot&&A)):x.variant.dye(y.mascot?C:"#ff6806",F??A);if(N("shorts")&&b)y.shorts?b.color.set(oo[y.shorts][1]).multiplyScalar(1.7):b.color.copy(S);if(N("shoes"))x.dyeShoe("upper",oo[y.shoes]?.[1]??E.upper),x.dyeShoe("straps",y.shoes?"#ffffff":E.straps);x.variant.hat(y.head),x.see(t||!y.eyes?y.eyes:y.eyes+1)},x.leave=()=>{x.home(),x.stop(),removeEventListener("pointermove",o),x.canvas.remove(),x.renderer.dispose(),x.renderer.forceContextLoss()};for(let m=0;m<10;m++)x.run(0.1),await new Promise((y)=>setTimeout(y));return x}var uo;function Z2(e,t){if(uo?.kind===t)return uo.bird;uo?.bird.then((i)=>i.leave(),()=>{});let n={kind:t,bird:AM(e,t)};return n.bird.catch(()=>{if(uo===n)uo=null}),uo=n,n.bird}export{wM as blue,Z2 as hatch};
