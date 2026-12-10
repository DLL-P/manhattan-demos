(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,74652,a=>{"use strict";var b,c,d,e,f=a.i(43476),g=a.i(71645),h=a.i(98903),i=a.i(38408),j=a.i(43257),k=a.i(48455),l=a.i(90072);a.i(67697);var m=a.i(45684),n=a.i(8263),o=a.i(85087),p=a.i(73553),q=a.i(25329),r=a.i(31067),s=l,t=a.i(48823);function u(a,b,c){let d=(0,i.f)(a=>a.size),e=(0,i.f)(a=>a.viewport),f="number"==typeof a?a:d.width*e.dpr,h="number"==typeof b?b:d.height*e.dpr,j=("number"==typeof a?c:a)||{},{samples:k=0,depth:m,...n}=j,o=null!=m?m:j.depthBuffer,p=g.useMemo(()=>{let a=new l.qL(f,h,{minFilter:l.VV,magFilter:l.VV,type:l.HN,...n});return o&&(a.depthTexture=new l.ei(f,h,l.h5)),a.samples=k,a},[]);return g.useLayoutEffect(()=>{p.setSize(f,h),k&&(p.samples=k)},[k,p,f,h]),g.useEffect(()=>()=>p.dispose(),[]),p}var v=l;let w=(b={},c="void main() { }",d="void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); discard;  }",(e=class extends v.Zg{constructor(a){for(let e in super({vertexShader:c,fragmentShader:d,...a}),b)this.uniforms[e]=new v.MY(b[e]),Object.defineProperty(this,e,{get(){return this.uniforms[e].value},set(a){this.uniforms[e].value=a}});this.uniforms=v.SP.clone(this.uniforms)}}).key=v.rB.generateUUID(),e);class x extends s.Ox{constructor(a=6,b=!1){super(),this.uniforms={chromaticAberration:{value:.05},transmission:{value:0},_transmission:{value:1},transmissionMap:{value:null},roughness:{value:0},thickness:{value:0},thicknessMap:{value:null},attenuationDistance:{value:1/0},attenuationColor:{value:new s.Es("white")},anisotropicBlur:{value:.1},time:{value:0},distortion:{value:0},distortionScale:{value:.5},temporalDistortion:{value:0},buffer:{value:null}},this.onBeforeCompile=c=>{var d;c.uniforms={...c.uniforms,...this.uniforms},(null!=(d=this.anisotropy)?d:0)>0&&(c.defines.USE_ANISOTROPY=""),b?c.defines.USE_SAMPLER="":c.defines.USE_TRANSMISSION="",c.fragmentShader=`
      uniform float chromaticAberration;         
      uniform float anisotropicBlur;      
      uniform float time;
      uniform float distortion;
      uniform float distortionScale;
      uniform float temporalDistortion;
      uniform sampler2D buffer;

      vec3 random3(vec3 c) {
        float j = 4096.0*sin(dot(c,vec3(17.0, 59.4, 15.0)));
        vec3 r;
        r.z = fract(512.0*j);
        j *= .125;
        r.x = fract(512.0*j);
        j *= .125;
        r.y = fract(512.0*j);
        return r-0.5;
      }

      uint hash( uint x ) {
        x += ( x << 10u );
        x ^= ( x >>  6u );
        x += ( x <<  3u );
        x ^= ( x >> 11u );
        x += ( x << 15u );
        return x;
      }

      // Compound versions of the hashing algorithm I whipped together.
      uint hash( uvec2 v ) { return hash( v.x ^ hash(v.y)                         ); }
      uint hash( uvec3 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z)             ); }
      uint hash( uvec4 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z) ^ hash(v.w) ); }

      // Construct a float with half-open range [0:1] using low 23 bits.
      // All zeroes yields 0.0, all ones yields the next smallest representable value below 1.0.
      float floatConstruct( uint m ) {
        const uint ieeeMantissa = 0x007FFFFFu; // binary32 mantissa bitmask
        const uint ieeeOne      = 0x3F800000u; // 1.0 in IEEE binary32
        m &= ieeeMantissa;                     // Keep only mantissa bits (fractional part)
        m |= ieeeOne;                          // Add fractional part to 1.0
        float  f = uintBitsToFloat( m );       // Range [1:2]
        return f - 1.0;                        // Range [0:1]
      }

      // Pseudo-random value in half-open range [0:1].
      float randomBase( float x ) { return floatConstruct(hash(floatBitsToUint(x))); }
      float randomBase( vec2  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec3  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec4  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float rand(float seed) {
        float result = randomBase(vec3(gl_FragCoord.xy, seed));
        return result;
      }

      const float F3 =  0.3333333;
      const float G3 =  0.1666667;

      float snoise(vec3 p) {
        vec3 s = floor(p + dot(p, vec3(F3)));
        vec3 x = p - s + dot(s, vec3(G3));
        vec3 e = step(vec3(0.0), x - x.yzx);
        vec3 i1 = e*(1.0 - e.zxy);
        vec3 i2 = 1.0 - e.zxy*(1.0 - e);
        vec3 x1 = x - i1 + G3;
        vec3 x2 = x - i2 + 2.0*G3;
        vec3 x3 = x - 1.0 + 3.0*G3;
        vec4 w, d;
        w.x = dot(x, x);
        w.y = dot(x1, x1);
        w.z = dot(x2, x2);
        w.w = dot(x3, x3);
        w = max(0.6 - w, 0.0);
        d.x = dot(random3(s), x);
        d.y = dot(random3(s + i1), x1);
        d.z = dot(random3(s + i2), x2);
        d.w = dot(random3(s + 1.0), x3);
        w *= w;
        w *= w;
        d *= w;
        return dot(d, vec4(52.0));
      }

      float snoiseFractal(vec3 m) {
        return 0.5333333* snoise(m)
              +0.2666667* snoise(2.0*m)
              +0.1333333* snoise(4.0*m)
              +0.0666667* snoise(8.0*m);
      }
`+c.fragmentShader,c.fragmentShader=c.fragmentShader.replace("#include <transmission_pars_fragment>",`
        #ifdef USE_TRANSMISSION
          // Transmission code is based on glTF-Sampler-Viewer
          // https://github.com/KhronosGroup/glTF-Sample-Viewer
          uniform float _transmission;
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
          vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in vec3 modelScale ) {
            // Direction of refracted light.
            // n is normalized once when the sample normal is built.
            vec3 refractionVector = refract( - v, n, 1.0 / ior );
            // The thickness is specified in local space.
            return normalize( refractionVector ) * thickness * modelScale;
          }
          float applyIorToRoughness( const in float roughness, const in float ior ) {
            // Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and
            // an IOR of 1.5 results in the default amount of microfacet refraction.
            return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
          }
          vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
            float framebufferLod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );            
            #ifdef USE_SAMPLER
              #ifdef texture2DLodEXT
                return texture2DLodEXT(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #else
                return texture2D(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #endif
            #else
              return texture2D(buffer, fragCoord.xy);
            #endif
          }
          vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
            const in vec3 position, const in vec3 modelScale, const in vec3 attenuationCoefficient, const in vec3 F,
            const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
            const in float attenuationDistance ) {
            vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelScale );
            vec3 refractedRayExit = position + transmissionRay;
            // Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
            vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
            vec2 refractionCoords = ndcPos.xy / ndcPos.w;
            refractionCoords += 1.0;
            refractionCoords /= 2.0;
            // Sample framebuffer to get pixel the refracted ray hits.
            vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
            vec3 attenuatedColor = transmittedLight.rgb;
            if ( !isinf( attenuationDistance ) ) {
              // Apply Beer's law.
              attenuatedColor *= exp( - attenuationCoefficient * length( transmissionRay ) );
            }
            return vec4( ( 1.0 - F ) * attenuatedColor * diffuseColor, transmittedLight.a );
          }
        #endif
`),c.fragmentShader=c.fragmentShader.replace("#include <transmission_fragment>",`  
        // Improve the refraction to use the world pos
        material.transmission = _transmission;
        material.transmissionAlpha = 1.0;
        material.thickness = thickness;
        material.attenuationDistance = attenuationDistance;
        material.attenuationColor = attenuationColor;
        #ifdef USE_TRANSMISSIONMAP
          material.transmission *= texture2D( transmissionMap, vUv ).r;
        #endif
        #ifdef USE_THICKNESSMAP
          material.thickness *= texture2D( thicknessMap, vUv ).g;
        #endif
        
        if (material.transmission != 0.0) {
          vec3 pos = vWorldPosition;
          float runningSeed = 0.0;
          vec3 v = normalize( cameraPosition - pos );
          vec3 n = inverseTransformDirection( normal, viewMatrix );
          vec3 transmission = vec3(0.0);
          float randomCoords = rand(runningSeed++);
          float thickness_smear = thickness * max(pow(roughnessFactor, 0.33), anisotropicBlur);
          vec3 distortionNormal = vec3(0.0);
          vec3 temporalOffset = vec3(time, -time, -time) * temporalDistortion;

          vec3 modelScale = vec3(
            length( vec3( modelMatrix[ 0 ].xyz ) ),
            length( vec3( modelMatrix[ 1 ].xyz ) ),
            length( vec3( modelMatrix[ 2 ].xyz ) )
          );

          // Beer's-law coefficient
          vec3 attenuationCoefficient = vec3(0.0);
          if ( !isinf( material.attenuationDistance ) ) {
            attenuationCoefficient = -log( material.attenuationColor ) / material.attenuationDistance;
          }

          if (distortion > 0.0) {
            distortionNormal = distortion * vec3(snoiseFractal(vec3((pos * distortionScale + temporalOffset))), snoiseFractal(vec3(pos.zxy * distortionScale - temporalOffset)), snoiseFractal(vec3(pos.yxz * distortionScale + temporalOffset)));
          }
          for (float i = 0.0; i < ${a}.0; i ++) {
            vec3 sampleNorm;
            if (roughnessFactor > 0.0) {
              sampleNorm = normalize(n + roughnessFactor * roughnessFactor * 2.0 * normalize(vec3(rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5)) * pow(rand(runningSeed++), 0.33) + distortionNormal);
            } else {
              // Smooth surfaces skip four hashes, a pow, and a normalization per sample
              sampleNorm = normalize(n + distortionNormal);
            }
            float sampleProgress = (i + randomCoords) / float(${a});
            float sampleThickness = material.thickness + thickness_smear * sampleProgress;
            // Fresnel is identical for RGB; only the refracted IOR changes.
            vec3 F = EnvironmentBRDF( sampleNorm, v, material.specularColor, material.specularF90, material.roughness );
            if (chromaticAberration == 0.0) {
              // With one IOR, a single framebuffer sample supplies all RGB channels
              transmission += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior, sampleThickness, material.attenuationDistance
              ).rgb;
            } else {
              float aberration = chromaticAberration * sampleProgress;
              transmission.r += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior, sampleThickness, material.attenuationDistance
              ).r;
              transmission.g += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior * (1.0 + aberration), sampleThickness, material.attenuationDistance
              ).g;
              transmission.b += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior * (1.0 + 2.0 * aberration), sampleThickness, material.attenuationDistance
              ).b;
            }
          }
          transmission /= ${a}.0;
          totalDiffuse = mix( totalDiffuse, transmission, material.transmission );
        }
`)},Object.keys(this.uniforms).forEach(a=>Object.defineProperty(this,a,{get:()=>this.uniforms[a].value,set:b=>this.uniforms[a].value=b}))}}let y=g.forwardRef(({buffer:a,transmissionSampler:b=!1,backside:c=!1,side:d=s.de,transmission:e=1,thickness:f=0,backsideThickness:i=0,backsideEnvMapIntensity:j=1,samples:k=10,resolution:l,backsideResolution:m,background:n,anisotropy:o,anisotropicBlur:p,...q},v)=>{let y,z,A,B;(0,t.f)({MeshTransmissionMaterial:x});let C=g.useRef(null),[D]=g.useState(()=>new w),E=null!=m?m:l,F=u(E,E),G=u(l,l);return(0,h.f)(a=>{let e=C.current;if(e.uniforms.time.value=a.clock.elapsedTime,e.uniforms.buffer.value===G.texture&&!b){var g;(B=null==(g=e.__r3f)||null==(g=g.parent)?void 0:g.object)&&e.visible&&0!==e.uniforms._transmission.value&&(A=a.gl.toneMapping,y=a.scene.background,z=e.envMapIntensity,a.gl.toneMapping=s.rK,n&&(a.scene.background=n),B.material=D,c&&(a.gl.setRenderTarget(F),a.gl.render(a.scene,a.camera),B.material=e,e.uniforms.buffer.value=F.texture,e.uniforms.thickness.value=i,e.side=s.tw,d!==s.tw&&(e.needsUpdate=!0),e.envMapIntensity=j),a.gl.setRenderTarget(G),a.gl.render(a.scene,a.camera),B.material=e,e.uniforms.thickness.value=f,e.side=d,c&&d!==s.tw&&(e.needsUpdate=!0),e.uniforms.buffer.value=G.texture,e.envMapIntensity=z,a.scene.background=y,a.gl.setRenderTarget(null),a.gl.toneMapping=A)}}),g.useImperativeHandle(v,()=>C.current,[]),g.createElement("meshTransmissionMaterial",(0,r.f)({args:[k,b],ref:C},q,{buffer:a||G.texture,_transmission:e,anisotropicBlur:null!=p?p:o,transmission:b?e:0,thickness:f,side:d}))});var z=a.i(52260);let A=1,B=.62,C=.13,D=1.22,E=.14,F=.055,G=.1,H=.25,I=1.1,J={raio:.15,altura:.12},K={raio:.095,altura:.12},L={largura:.7,altura:.36,profundidade:.52},M=1.72;function N(a,b,c){let d=a/2,e=b/2;return[{x:d-c,z:e},{x:d,z:e-c},{x:d,z:-e+c},{x:d-c,z:-e},{x:-d+c,z:-e},{x:-d,z:-e+c},{x:-d,z:e-c},{x:-d+c,z:e}]}function O(a){return a.map((b,c)=>{let d=a[(c+1)%a.length],e=d.x-b.x,f=d.z-b.z,g=Math.hypot(e,f)||1,h=f/g,i=-e/g;return h*((b.x+d.x)/2)+i*((b.z+d.z)/2)<0&&(h=-h,i=-i),{x:h,z:i}})}function P(a,b,c){let d=a.length;return a.map((a,e)=>{let f=b[(e-1+d)%d],g=b[e],h=c/(1+f.x*g.x+f.z*g.z);return{x:a.x-(f.x+g.x)*h,z:a.z-(f.z+g.z)*h}})}function Q(a,b,c,d,e,f,g,h){let i=b[3*c],j=b[3*c+1],k=b[3*c+2],l=b[3*d]-i,m=b[3*d+1]-j,n=b[3*d+2]-k,o=b[3*e]-i,p=b[3*e+1]-j,q=b[3*e+2]-k;(m*q-n*p)*f+(n*o-l*q)*g+(l*p-m*o)*h>=0?a.push(c,d,e):a.push(c,e,d)}function R(a){let b=a.passosCurva??10,c=N(a.largura,a.profundidade,a.chanfro),d=O(c),e=[];if(a.raioBase>0)for(let c=0;c<=b;c++){let d=c/b*(Math.PI/2);e.push({y:a.raioBase-a.raioBase*Math.cos(d),recuo:a.raioBase-a.raioBase*Math.sin(d),h:Math.sin(d),v:-Math.cos(d)})}else e.push({y:0,recuo:0,h:1,v:0});if(a.raioTopo>0)for(let c=0;c<=b;c++){let d=c/b*(Math.PI/2);e.push({y:a.altura-a.raioTopo+a.raioTopo*Math.sin(d),recuo:a.raioTopo-a.raioTopo*Math.cos(d),h:Math.cos(d),v:Math.sin(d)})}else e.push({y:a.altura,recuo:0,h:1,v:0});let f=[],g=[],h=[],i=[],j=c.length,k=e.map(a=>P(c,d,a.recuo)),m=a.suavizarChanfro??0,n=(a,b)=>{let c=a.x*(1-m)+b.x*m,d=a.z*(1-m)+b.z*m,e=Math.hypot(c,d)||1;return{x:c/e,z:d/e}};for(let b=0;b<j;b++){let c=d[b],l=m>0&&b%2==0,o=l?n(c,d[(b-1+j)%j]):c,p=l?n(c,d[(b+1)%j]):c,q=f.length/3;e.forEach((c,d)=>{let e=k[d];for(let[a,d]of[[e[b],o],[e[(b+1)%j],p]]){let b=Math.hypot(d.x*c.h,c.v,d.z*c.h)||1;f.push(a.x,c.y,a.z),g.push(d.x*c.h/b,c.v/b,d.z*c.h/b)}h.push(b/j,c.y/a.altura,(b+1)/j,c.y/a.altura)});for(let a=0;a<e.length-1;a++){let b=q+2*a,c=b+1,d=b+2,h=b+3,j=g[3*b],k=g[3*b+1],l=g[3*b+2];1e-6>Math.abs(f[3*b+1]-f[3*d+1])&&e[a].recuo===e[a+1].recuo||(Q(i,f,b,c,h,j,k,l),Q(i,f,b,h,d,j,k,l))}}let o=(b,c)=>{let d=k[b],l=e[b].y,m=f.length/3;f.push(0,l,0),g.push(0,c,0),h.push(.5,.5),d.forEach(b=>{f.push(b.x,l,b.z),g.push(0,c,0),h.push(.5+b.x/a.largura,.5+b.z/a.profundidade)});for(let a=0;a<j;a++)Q(i,f,m,m+1+a,m+1+(a+1)%j,0,c,0)};!1!==a.tampaTopo&&o(e.length-1,1),!1!==a.tampaBase&&o(0,-1);let p=new l.ld;return p.setAttribute("position",new l.ki(f,3)),p.setAttribute("normal",new l.ki(g,3)),p.setAttribute("uv",new l.ki(h,2)),p.setIndex(i),p.computeBoundingSphere(),p}function S(a,b,c){let d=a.attributes.position,e=new Float32Array(3*d.count);for(let a=0;a<d.count;a++){let f=b+(c-b)*Math.min(1,Math.max(0,d.getY(a)));e[3*a]=e[3*a+1]=e[3*a+2]=f}return a.setAttribute("color",new l.f5(e,3)),a}function T(a){return{largura:A-2*a.parede,profundidade:B-2*a.parede,chanfro:C-a.parede*(2-Math.SQRT2)}}function U(a={parede:G}){return S(R({...T(a),altura:1,raioTopo:0,raioBase:a.raioBase??0,passosCurva:6,tampaTopo:!1,suavizarChanfro:a.suavizarChanfro}),.5,1)}function V(a={parede:G}){let b=T(a),c=N(b.largura,b.profundidade,b.chanfro),d=O(c),e=P(c,d,.035),f=[0,-.022,0];c.forEach(a=>f.push(a.x,0,a.z)),e.forEach(a=>f.push(a.x,-.016,a.z));let g=c.length,h=[];for(let a=0;a<g;a++){let b=(a+1)%g,c=1+a,d=1+b,e=1+g+a,i=1+g+b;Q(h,f,0,e,i,0,1,0),Q(h,f,e,c,d,0,1,0),Q(h,f,e,d,i,0,1,0)}let i=new l.ld;if(i.setAttribute("position",new l.ki(f,3)),i.setIndex(h),i.computeVertexNormals(),void 0===a.brilhoBorda)return S(i,1.15,1.15);let j=new Float32Array((1+2*g)*3).fill(1);for(let b=1;b<=g;b++)j[3*b]=j[3*b+1]=j[3*b+2]=a.brilhoBorda;return i.setAttribute("color",new l.f5(j,3)),i}let W={bandeja:{l:1.26,p:.88,a:.34},tampa:{l:1.32,p:.94,a:1.92},parede:.022,fita:.09};function X(a,b,c,d,e){let f=[],g=(a,b,c,d,e,g)=>{let h=new l.kG(a,b,c);h.translate(d,e,g),f.push(h)},h=e?d/2:c-d/2;g(a,d,b,0,h,0),g(a,c,d,0,c/2,b/2-d/2),g(a,c,d,0,c/2,-b/2+d/2),g(d,c,b-2*d,a/2-d/2,c/2,0),g(d,c,b-2*d,-a/2+d/2,c/2,0);let i=(0,z.M)(f);return f.forEach(a=>a.dispose()),i}let Y="'Italiana', 'Cormorant Garamond Variable', Georgia, serif",Z="'Cormorant Garamond Variable', Georgia, serif",$="'Manrope Variable', 'Inter Variable', system-ui, sans-serif";function _(){return"u"<typeof document||!document.fonts?Promise.resolve():Promise.all([document.fonts.load(`120px ${Y}`,"MARÉ Âmbar"),document.fonts.load(`italic 600 80px ${Z}`,"Ana"),document.fonts.load(`600 24px ${$}`,"SAL & NÉROLI")]).catch(()=>void 0)}function aa(a,b){let c=document.createElement("canvas");return c.width=a,c.height=b,c}function ab(a,b=!0){let c=new l.Nk(a);return b&&(c.colorSpace=l.nj),c.anisotropy=4,c}function ac(a,b,c,d,e){let f=[...b].map(b=>a.measureText(b).width),g=f.reduce((a,b)=>a+b,0)+e*(f.length-1),h=c-g/2,i=a.textAlign;return a.textAlign="left",[...b].forEach((b,c)=>{a.fillText(b,h,d),h+=f[c]+e}),a.textAlign=i,g}function ad(a,b,c,d,e,f=0){let g=d;for(let h=0;h<30&&(a.font=b(g),!(a.measureText(c).width+f*Math.max(0,[...c].length-1)*(g/d)<=e));h++)g*=.92;return g}let ae=[{x:0,y:.155,h:.4,giro:-.42},{x:.02,y:.1,h:.4,giro:-.3},{x:0,y:.13,h:.26,giro:0},{x:0,y:.13,h:.26,giro:0},{x:0,y:.25,h:.25,giro:-.3},{x:0,y:.215,h:.33,giro:0},{x:0,y:.13,h:.34,giro:-.25},{x:0,y:.315,h:.17,giro:-.3}],af=[{x:.17,y:-.01,h:.62,giro:-.45},{x:.15,y:-.05,h:.56,giro:-.3},{x:.17,y:.04,h:.44,giro:0},{x:.17,y:.04,h:.44,giro:0},{x:.2,y:.02,h:.55,giro:-.3},{x:.19,y:0,h:.68,giro:0},{x:.19,y:0,h:.58,giro:-.25},{x:.2,y:.02,h:.54,giro:-.3}],ag={retrato:!0,t:0,movimento:!0,x:0,y:0,escala:1,giroBase:0,giroAuto:0,inclinacao:0,chao:-1,tampa:0,aperto:0,idadeBorrifo:100,corLiquido:new l.Es("#3f93b8"),nivel:.8,jato:0,alto:new l.Es("#06141d"),baixo:new l.Es("#16465c"),chaoCor:new l.Es("#1d3e4b"),luz:new l.Es("#cfeeff"),intensidade:2.2,palavra:"MARÉ",subida:[0,0,0],foco:[0,0,0],notas:0,etiquetaCamada:-1,caixa:0,caixaAberta:1,caixaId:"areia",bico:new l.cE};function ah(a,b,c,d){return a.includes(b),a.replace(b,c)}let ai=D-.01,aj=ai+J.altura,ak=aj-.02,al={parede:.045,raioBase:.05,suavizarChanfro:.85,brilhoBorda:2.2};function am({children:a}){let{qualidade:b,isMobile:c}=(0,m.A)(),d="alta"===b,e=(0,g.useMemo)(()=>({vidro:R({largura:A,profundidade:B,chanfro:C,altura:D,raioTopo:E,raioBase:F,passosCurva:16,suavizarChanfro:.85}),liquido:U(),menisco:V(),liquidoBaixa:U(al),meniscoBaixa:V(al),seixo:function(){let{largura:a,altura:b,profundidade:c}=L,d=new l.Gu(1,56,36),e=d.attributes.position,f=new l.cE;for(let d=0;d<e.count;d++){var g,h,i;f.fromBufferAttribute(e,d);let j=1+.045*(g=1.4*f.x,.5*Math.sin(2.1*g+1.3*(h=1.4*f.y))+.3*Math.sin(3.7*h-2.2*(i=1.4*f.z)+1.7)+.2*Math.sin(5.3*i+4.1*g+.4));f.multiplyScalar(j),f.y<-.45&&(f.y=-.45+(f.y+.45)*.25),f.set(f.x*a/2,(f.y+.45)*b/1.45,f.z*c/2),e.setXYZ(d,f.x,f.y,f.z)}return d.computeVertexNormals(),d}(),tubo:new l.o1(.011,.011,1,10,1,!0),colar:new l.o1(J.raio,1.04*J.raio,J.altura,40),friso:new l.fa(1.02*J.raio,.008,8,40),atuador:new l.o1(K.raio,K.raio,K.altura,32),bico:new l.x5(.018,16),jato:new l.o1(.012,.016,1,10,1,!0),rotulo:new l.CQ(.66,.825)}),[]),j=(0,g.useMemo)(()=>{var a,b;let c,d,e,f,g=aa(256,256);!function(a){let b=a.getContext("2d");if(!b)return;let c=a.width,d=b.createLinearGradient(0,0,c,c);d.addColorStop(0,"#d9cfbf"),d.addColorStop(1,"#c4b6a0"),b.fillStyle=d,b.fillRect(0,0,c,c);for(let a=0;a<26;a++){let d=37*a%c+6*Math.sin(a);b.strokeStyle=`rgba(${150+a%3*20}, ${135+a%4*10}, 110, 0.18)`,b.lineWidth=1+a%3,b.beginPath(),b.moveTo(0,d);for(let e=0;e<=c;e+=16)b.lineTo(e,d+4*Math.sin(.03*e+a));b.stroke()}for(let a=0;a<420;a++){let d=97.13*a%c,e=(61.7*a+40*Math.sin(a))%c;b.fillStyle=`rgba(90, 78, 60, ${.12+a%5*.04})`,b.beginPath(),b.ellipse(d,Math.abs(e),.8+a%4*.7,.6+a%3*.4,0,0,2*Math.PI),b.fill()}}(g);let h=ab(g),i=aa(768,960),j=ab(i);return{liquido:new l.Ox({color:"#3f93b8",roughness:.08,metalness:0,clearcoat:1,emissive:"#3f93b8",emissiveIntensity:.1,envMapIntensity:1.3,vertexColors:!0}),jato:new l.aV({color:"#3f93b8",roughness:.1,emissive:"#3f93b8",emissiveIntensity:.4}),tubo:new l.aV({color:"#dfe7ea",roughness:.25}),metal:new l.Ox({color:"#cdb68e",metalness:1,roughness:.32,anisotropy:.7,envMapIntensity:1.4}),bico:new l.p$({color:"#1a1410"}),pedra:new l.aV({map:h,roughness:.86,metalness:0,envMapIntensity:.7}),pedraTex:h,rotuloCanvas:i,rotuloTex:j,rotulo:new l.aV({map:j,emissiveMap:j,emissive:new l.Es("#ffffff"),emissiveIntensity:.32,transparent:!0,depthWrite:!1,roughness:.45,polygonOffset:!0,polygonOffsetFactor:-2}),vidroBaixo:(a={alfaFrente:.04,alfaBorda:.86,tinta:"#0b2a33",borda:.05,potencia:2.4,reflexo:1.5,fundo:H,ombro:I-.02,alfaGrosso:.65},c=new l.Ox({color:"#000000",roughness:.04,metalness:0,ior:1.5,specularIntensity:1,clearcoat:.3,clearcoatRoughness:.03,envMapIntensity:a.reflexo,transparent:!0,depthWrite:!1,blending:l.UM,blendEquation:l.qR,blendSrc:l.Vt,blendDst:l.oL}),d={uAlfaFrente:{value:a.alfaFrente},uAlfaBorda:{value:a.alfaBorda},uTinta:{value:new l.Es(a.tinta)},uBorda:{value:a.borda},uPotencia:{value:a.potencia},uFundo:{value:a.fundo},uOmbro:{value:a.ombro},uAlfaGrosso:{value:a.alfaGrosso},uCorFundo:{value:new l.Es("#3f93b8")}},c.onBeforeCompile=a=>{Object.assign(a.uniforms,d),a.vertexShader=ah(a.vertexShader,"void main() {","varying float vAltura;\nvoid main() {","vidro/vert"),a.vertexShader=ah(a.vertexShader,"#include <begin_vertex>","#include <begin_vertex>\nvAltura = transformed.y;","vidro/vert"),a.fragmentShader=ah(a.fragmentShader,"void main() {",`uniform float uAlfaFrente;
uniform float uAlfaBorda;
uniform vec3 uTinta;
uniform float uBorda;
uniform float uPotencia;
uniform float uFundo;
uniform float uOmbro;
uniform float uAlfaGrosso;
uniform vec3 uCorFundo;
varying float vAltura;
void main() {`,"vidro/frag"),a.fragmentShader=ah(a.fragmentShader,"#include <opaque_fragment>",`float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), uPotencia);
float alfa = mix(uAlfaFrente, uAlfaBorda, fr);
// espessura por gradiente (sem linha): fundo grosso embaixo, ombro em cima
float fundo = 1.0 - smoothstep(uFundo * 0.55, uFundo + 0.015, vAltura);
float ombro = smoothstep(uOmbro, uOmbro + 0.12, vAltura) * 0.55;
float grosso = max(fundo, ombro);
alfa = mix(alfa, max(alfa, uAlfaGrosso), grosso);
// reflexo (soma) + tinta (pr\xe9-multiplicada pelo alfa) + cor do l\xedquido no fundo + luz de borda
// na borda rasante o vidro grosso reflete o pr\xf3prio interior (escuro): o reflexo do ambiente cede
vec3 cor = outgoingLight * mix(1.0, 0.35, fr) + uTinta * alfa + uCorFundo * fundo * 0.1 + vec3(uBorda) * fr;
gl_FragColor = vec4(cor, alfa);`,"vidro/frag")},c.customProgramCacheKey=()=>"perfume-vidro-baixo",c.userData.uniforms=d,c),liquidoBaixo:(b={opacidade:.9,absorcao:.5},e=new l.aV({color:"#3f93b8",roughness:.9,metalness:0,envMapIntensity:.25,vertexColors:!0,transparent:!0,opacity:b.opacidade}),f={uAbsorcao:{value:b.absorcao}},e.onBeforeCompile=a=>{Object.assign(a.uniforms,f),a.vertexShader=ah(a.vertexShader,"void main() {","varying float vVertical;\nvoid main() {","liquido/vert"),a.vertexShader=ah(a.vertexShader,"#include <beginnormal_vertex>","#include <beginnormal_vertex>\nvVertical = objectNormal.y;","liquido/vert"),a.fragmentShader=ah(a.fragmentShader,"void main() {","uniform float uAbsorcao;\nvarying float vVertical;\nvoid main() {","liquido/frag"),a.fragmentShader=ah(a.fragmentShader,"#include <opaque_fragment>",`// absor\xe7\xe3o s\xf3 nas faces laterais (a superf\xedcie de cima n\xe3o escurece)
float lado = 1.0 - clamp(abs(vVertical), 0.0, 1.0);
float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 1.6) * lado;
vec3 cor = diffuseColor.rgb * 0.6 * (1.0 - uAbsorcao * fr) + outgoingLight * 0.12;
// superf\xedcie de cima (menisco): vista atrav\xe9s do ombro ela some quase toda — fica a linha clara
// da borda (cor por v\xe9rtice) e um v\xe9u leve, em vez de uma "tampa" chapada sobre o l\xedquido
float cima = smoothstep(0.6, 1.0, vVertical);
gl_FragColor = vec4(cor, mix(mix(diffuseColor.a, 1.0, fr * 0.5), diffuseColor.a * 0.45, cima));`,"liquido/frag")},e.customProgramCacheKey=()=>"perfume-liquido-baixo",e)}},[]);(0,g.useEffect)(()=>()=>{Object.values(e).forEach(a=>a.dispose()),j.liquido.dispose(),j.jato.dispose(),j.tubo.dispose(),j.metal.dispose(),j.bico.dispose(),j.pedra.dispose(),j.pedraTex.dispose(),j.rotulo.dispose(),j.rotuloTex.dispose(),j.vidroBaixo.dispose(),j.liquidoBaixo.dispose()},[e,j]),(0,g.useEffect)(()=>{j.liquido.transparent=!0,j.liquido.opacity=.7,j.liquido.needsUpdate=!0},[j]);let k=(0,i.f)(a=>a.gl);(0,g.useEffect)(()=>{j.rotuloTex.anisotropy=Math.min(8,k.capabilities.getMaxAnisotropy()),j.rotuloTex.needsUpdate=!0},[k,j]);let n=(0,p.L)(a=>a.fragrancia),r=(0,p.L)(a=>a.gravacao),s=(0,p.L)(a=>a.estilo),t=(0,p.L)(a=>a.capa),u=(0,p.L)(a=>a.ativo),v=(0,q._)(u,t,n),w=(0,p.L)(a=>4===a.ativo&&!a.resultado&&a.respostas.length>0);(0,g.useEffect)(()=>{let a=!0,b=o.g[v],c=()=>{!function(a,b){let c=a.getContext("2d");if(!c)return;c.setTransform(1,0,0,1,0,0),c.clearRect(0,0,a.width,a.height);let d=a.width/512;if(c.setTransform(d,0,0,d,0,0),c.fillStyle=b.cor,c.textAlign="center",c.textBaseline="alphabetic",c.shadowColor="rgba(0,0,0,0.28)",c.shadowBlur=3,c.shadowOffsetY=1,b.nome){var e,f;let a,d,g,h,i;c.font=`600 22px ${$}`,ac(c,b.marca.toUpperCase(),256,74,7),c.fillRect(234,98,44,1.5),e=c,d=(a=(f=b.nome).toUpperCase().split(" ")).length>1&&f.length>8?a:[f.toUpperCase()],h=ad(e,g=a=>`400 ${a}px ${Y}`,d.reduce((a,b)=>a.length>b.length?a:b),d.length>1?88:128,430.08,6),e.font=g(h),i=d.length>1?210:236,d.forEach(a=>{ac(e,a,256,i,.06*h),i+=1.02*h})}else{let a=a=>`400 ${a}px ${Y}`,d=b.marca.toUpperCase(),e=ad(c,a,d,64,430.08,6);c.font=a(e),ac(c,d,256,226,.12*e),c.fillRect(234,262,44,1.5)}c.font=`italic 500 34px ${Z}`,c.fillText(b.tipo,256,330),c.font=`500 19px ${$}`,ac(c,b.volume.toUpperCase(),256,368,5),function(a,b){let c=b.gravacao.trim();if(c){if(a.shadowBlur=2,"italica"===b.estilo){let b=a=>`italic 600 ${a}px ${Z}`,d=ad(a,b,c,84,409.6);a.font=b(d),a.fillText(c,256,505+.25*d)}else{let b=a=>`400 ${a}px ${Y}`,d=c.toUpperCase(),e=ad(a,b,d,66,409.6,8);a.font=b(e),ac(a,d,256,505+.3*e,.12*e)}a.shadowBlur=0,a.globalAlpha=.7,a.fillRect(92.16,430,327.68,1.2),a.fillRect(92.16,572,327.68,1.2),a.globalAlpha=1}}(c,b),c.setTransform(1,0,0,1,0,0)}(j.rotuloCanvas,{marca:o.X.nome,nome:w?"":b.nome,tipo:b.tipo,volume:b.volume,cor:w?"#f6f1e7":b.rotulo,gravacao:r,estilo:s}),j.rotuloTex.needsUpdate=!0};return c(),_().then(()=>a&&c()),()=>{a=!1}},[v,r,s,w,j]);let x=(0,g.useRef)(null),z=(0,g.useRef)(null),G=(0,g.useRef)(null),M=(0,g.useRef)(null),N=(0,g.useRef)(null),O=(0,g.useRef)(null),P=(0,g.useRef)(null),Q=(0,g.useRef)(null),S=(0,g.useRef)(null),T=(0,g.useRef)(null);(0,h.f)(()=>{d&&S.current&&(S.current.visible=!1)},-1),(0,h.f)(()=>{let a=x.current,b=z.current;if(!a||!b)return;let c=3===p.S.ativo&&p.S.cap[3]>.01&&p.S.cap[3]<.99;if(a.visible=!c,T.current&&(T.current.visible=!c),c)return;a.position.set(ag.x,ag.y,0),a.scale.setScalar(ag.escala),b.rotation.set(0,ag.giroBase+ag.giroAuto,ag.inclinacao),j.liquido.color.copy(ag.corLiquido),j.liquido.emissive.copy(ag.corLiquido),j.liquidoBaixo.color.copy(ag.corLiquido),j.vidroBaixo.userData.uniforms.uCorFundo.value.copy(ag.corLiquido),j.jato.color.copy(ag.corLiquido),j.jato.emissive.copy(ag.corLiquido);let d=Math.max(.02,(I-H)*ag.nivel);G.current&&(G.current.scale.y=d,G.current.position.y=H),M.current&&(M.current.position.y=H+d);let e=ag.tampa;if(N.current){let a=ag.retrato?.3:.46,b=ag.retrato?.1:.16;N.current.position.set(e*b,ak+e*a,-(.12*e)),N.current.rotation.set(.16*e,0,-(.3*e))}if(O.current&&(O.current.position.y=aj-.03*ag.aperto),P.current&&P.current.getWorldPosition(ag.bico),Q.current){let a=ag.jato;Q.current.visible=a>.02,Q.current.scale.set(a,2.6,a),Q.current.position.y=aj+K.altura+1.3}});let W=d?(0,f.jsx)(y,{ref:a=>{T.current=a},samples:c?4:6,resolution:c?384:640,backside:!c,backsideResolution:320,backsideThickness:.35,thickness:.45,ior:1.5,chromaticAberration:.012,anisotropicBlur:.12,distortion:.06,distortionScale:.4,temporalDistortion:0,roughness:.02,clearcoat:1,clearcoatRoughness:.02,attenuationColor:"#e3f2ef",attenuationDistance:2.2,envMapIntensity:1.5,color:"#ffffff"}):(0,f.jsx)("primitive",{object:j.vidroBaixo,attach:"material"});return(0,f.jsxs)("group",{ref:x,children:[(0,f.jsxs)("group",{ref:z,children:[(0,f.jsx)("mesh",{geometry:e.vidro,renderOrder:3,children:W}),(0,f.jsx)(an,{alvo:S},b),(0,f.jsx)("mesh",{ref:G,geometry:d?e.liquido:e.liquidoBaixa,material:d?j.liquido:j.liquidoBaixo,renderOrder:2}),(0,f.jsx)("mesh",{ref:M,geometry:d?e.menisco:e.meniscoBaixa,material:d?j.liquido:j.liquidoBaixo,renderOrder:2}),(0,f.jsx)("mesh",{geometry:e.tubo,material:j.tubo,position:[.06,(H+.03+ai)/2,-.03],scale:[1,ai-H-.03,1]}),(0,f.jsx)("mesh",{ref:S,geometry:e.rotulo,material:j.rotulo,renderOrder:4,position:[0,.64,B/2+.004]}),(0,f.jsxs)("group",{position:[0,ai+J.altura/2,0],children:[(0,f.jsx)("mesh",{geometry:e.colar,material:j.metal}),(0,f.jsx)("mesh",{geometry:e.friso,material:j.metal,rotation:[Math.PI/2,0,0],position:[0,-J.altura/2+.01,0]})]}),(0,f.jsxs)("group",{ref:O,position:[0,aj,0],children:[(0,f.jsx)("mesh",{geometry:e.atuador,material:j.metal,position:[0,K.altura/2,0]}),(0,f.jsx)("mesh",{ref:P,geometry:e.bico,material:j.bico,position:[-(.72*K.raio),.62*K.altura,.7*K.raio],rotation:[0,-Math.PI/4,0]})]}),(0,f.jsx)("mesh",{ref:Q,geometry:e.jato,material:j.jato,visible:!1}),(0,f.jsx)("group",{ref:N,position:[0,ak,0],children:(0,f.jsx)("mesh",{geometry:e.seixo,material:j.pedra})})]}),a]})}function an({alvo:a}){return(0,h.f)(()=>{a.current&&(a.current.visible=!0)}),null}let ao=`
  uniform vec3 uCor;
  uniform float uOpac;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uCor, a * a * vAlfa * uOpac);
    #include <colorspace_fragment>
  }
`;function ap(a,b,c){return new l.Zg({uniforms:{uCor:{value:new l.Es(a)},uOpac:{value:c},uTempo:{value:0},uTam:{value:b},uPixel:{value:1},uAltura:{value:1}},vertexShader:`
      attribute vec4 aSemente;
      uniform float uTempo;
      uniform float uTam;
      uniform float uPixel;
      uniform float uAltura;
      varying float vAlfa;
      void main() {
        vec3 p = position;
        float t = uTempo * (0.25 + aSemente.x * 0.5) + aSemente.y * 6.28;
        p.x += sin(t) * 0.08 * uAltura;
        p.z += cos(t * 0.8) * 0.08 * uAltura;
        p.y = position.y + mod(uTempo * 0.04 * (0.5 + aSemente.z) * uAltura + aSemente.w * uAltura, uAltura) - uAltura * 0.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float escala = length(modelMatrix[0].xyz);
        gl_PointSize = uTam * uPixel * escala * (0.5 + aSemente.z) / -mv.z;
        float borda = 1.0 - abs((p.y - position.y) / (uAltura * 0.5));
        vAlfa = smoothstep(0.0, 0.35, borda) * (0.4 + 0.6 * sin(t * 1.7 + aSemente.w * 9.0) * 0.5 + 0.3);
      }
    `,fragmentShader:ao,transparent:!0,depthWrite:!1,blending:l.tq})}function aq(a,b=1){let c=9301*b+49297,d=()=>(c=(9301*c+49297)%233280)/233280,e=new Float32Array(4*a);for(let a=0;a<e.length;a++)e[a]=d();return{arr:e,rnd:d}}let ar=[{y:1.86,r:.8},{y:1.06,r:.98},{y:.3,r:1.1}],as=[-.9,.9,Math.PI];function at(){let{camera:a,size:b}=(0,i.f)(),{raiz:c,aglomerados:d,rec:e,raios:j}=(0,g.useMemo)(()=>{let a={geos:[],mats:[],texs:[],flutuantes:[],instancias:[]},b=new l.C9,c=o.J.map(c=>c.notas.map(c=>{let d=function(a,b){let c=new l.C9,{rnd:d}=aq(1,13*a.nome.length+a.forma.length),e=new l.t,f=a=>(b.geos.push(a),a),g=a=>(b.mats.push(a),a),h=(a,c,d,f,g)=>{let h=new l.YJ(a,c,d);b.instancias.push(h);for(let a=0;a<d;a++)e.position.set(0,0,0),e.rotation.set(0,0,0),e.scale.setScalar(1),e.quaternion.identity(),f(a,e),e.updateMatrix(),h.setMatrixAt(a,e.matrix),g&&h.setColorAt(a,g(a));return h.instanceMatrix.needsUpdate=!0,h},i=new l.Es(a.cor),j=a=>()=>i.clone().offsetHSL((d()-.5)*a*.1,0,(d()-.5)*a);function k(b,e,i,j){let k=g(new l.aV({color:a.cor,roughness:.55,side:l.Vs,emissive:a.cor,emissiveIntensity:.08})),m=g(new l.aV({color:j,roughness:.6})),n=new l.as,o=new l.as,p=new l.as,q=new l.cE(0,1,0),r=new l.cE(1,0,0),s=[new l.cE(0,.02,.02),new l.cE(.13,-.07,-.03),new l.cE(-.12,-.05,.04)],t=s.map(()=>new l.FS((d()-.2)*.9,3*d(),(d()-.5)*.9));c.add(h(f(function(a=.5,b=.35){let c=new l.CQ(1,1,6,8),d=c.attributes.position;for(let c=0;c<d.count;c++){let e=d.getX(c),f=d.getY(c)+.5,g=e*(Math.pow(Math.sin(Math.PI*Math.min(1,.92*f+.04)),.75)*a)*2,h=g*g*2.2*b+.28*f*f;d.setXYZ(c,g,f,h)}return c.computeVertexNormals(),c}(e,i)),k,s.length*b,(a,c)=>{let e=Math.floor(a/b);n.setFromEuler(t[e]),o.setFromAxisAngle(q,a%b/b*Math.PI*2+e),p.setFromAxisAngle(r,1.05+.2*d()),c.quaternion.copy(n).multiply(o).multiply(p),c.position.copy(s[e]),c.scale.setScalar(0===e?.12:.09)})),c.add(h(f(new l.Pg(1,1)),m,s.length,(a,b)=>{b.position.copy(s[a]),b.scale.setScalar(0===a?.022:.017)}))}return({citrico:()=>{let a=aa(256,256);!function(a){let b=a.getContext("2d");if(!b)return;let c=a.width,d=c/2;b.clearRect(0,0,c,c),b.fillStyle="#c9b43a",b.beginPath(),b.arc(d,d,d,0,2*Math.PI),b.fill(),b.fillStyle="#f3ecc8",b.beginPath(),b.arc(d,d,.9*d,0,2*Math.PI),b.fill();for(let a=0;a<11;a++){let c=a/11*Math.PI*2+.05,e=(a+1)/11*Math.PI*2-.05,f=b.createRadialGradient(d,d,.1*d,d,d,.82*d);f.addColorStop(0,"#fff6b8"),f.addColorStop(.6,"#e9d75a"),f.addColorStop(1,"#d8c23c"),b.fillStyle=f,b.beginPath(),b.moveTo(d+Math.cos((c+e)/2)*d*.1,d+Math.sin((c+e)/2)*d*.1),b.arc(d,d,.82*d,c,e),b.closePath(),b.fill()}b.fillStyle="rgba(255,255,240,0.55)";for(let a=0;a<160;a++){let c=2.39996*a%(2*Math.PI),e=d*(.2+.618*a%1*.58);b.beginPath(),b.ellipse(d+Math.cos(c)*e,d+Math.sin(c)*e,2.2,1.2,c,0,2*Math.PI),b.fill()}}(a);let d=ab(a);b.texs.push(d);let e=f(new l.o1(.13,.13,.026,40)),h=g(new l.aV({color:"#c8b23a",roughness:.55})),i=g(new l.aV({map:d,roughness:.3,emissive:"#5a4a00",emissiveIntensity:.25}));[[0,0,0,1.25,.2],[.11,-.09,.05,.6,-.5],[-.1,.08,-.05,1.9,.9]].forEach(([a,b,d,f,g])=>{let j=new l.kE(e,[h,i,i]);j.position.set(a,b,d),j.rotation.set(f,0,g),c.add(j)})},cristais:()=>{let a=g(new l.Ox({color:"#f5f8f9",roughness:.12,clearcoat:1,emissive:"#9fb6c0",emissiveIntensity:.12}));c.add(h(f(new l.kG(1,1,1)),a,30,(a,b)=>{let c=.15*Math.cbrt(d()),e=d()*Math.PI*2,f=Math.acos(2*d()-1);b.position.set(c*Math.sin(f)*Math.cos(e),c*Math.cos(f)*.8,c*Math.sin(f)*Math.sin(e)),b.rotation.set(3*d(),3*d(),3*d()),b.scale.setScalar(.022+.03*d())}))},graos:()=>{let a=g(new l.aV({roughness:.42}));c.add(h(f(new l.Pg(1,2)),a,18,(a,b)=>{let c=.13*Math.cbrt(d()),e=d()*Math.PI*2,f=Math.acos(2*d()-1);b.position.set(c*Math.sin(f)*Math.cos(e),c*Math.cos(f),c*Math.sin(f)*Math.sin(e)),b.scale.setScalar(.022+.01*d())},j(.18)))},flor:()=>k(5,.5,.35,"#f2b84b"),estrela:()=>k(6,.28,.18,"#e6df98"),alga:()=>{let b=g(new l.aV({color:a.cor,roughness:.38,side:l.Vs,emissive:"#1d2a10",emissiveIntensity:.3}));c.add(h(f(function(){let a=new l.CQ(.07,.8,1,36),b=a.attributes.position;for(let a=0;a<b.count;a++){let c=b.getX(a),d=b.getY(a),e=.6+.6*Math.sin(3.2*(d+.4));b.setXYZ(a,c*e+.05*Math.sin(11*d),d,.05*Math.cos(7*d)+c*Math.sin(9*d)*.6)}return a.computeVertexNormals(),a}()),b,3,(a,b)=>{b.position.set((a-1)*.07,0,(d()-.5)*.06),b.rotation.set(0,1.1*a,(a-1)*.35),b.scale.setScalar(.62)}))},gotas:()=>{let b=g(new l.Ox({color:a.cor,roughness:.1,clearcoat:1,emissive:"#7a3606",emissiveIntensity:.55,sheen:.4}));c.add(h(f(function(){let a=[];for(let b=0;b<=18;b++){let c=b/18,d=Math.sin(Math.PI*Math.pow(c,.62))*Math.pow(1-c,.35)*.55;a.push(new l.wq(Math.max(d,1e-4),1.25*c-.45))}let b=new l.rj(a,20);return b.computeVertexNormals(),b}()),b,7,(a,b)=>{b.position.set((d()-.5)*.24,(d()-.5)*.2,(d()-.5)*.14),b.rotation.set((d()-.5)*.8,3*d(),(d()-.5)*.8),b.scale.setScalar(.055+.04*d())}))},lascas:()=>{let a=g(new l.aV({roughness:.78}));c.add(h(f(function(){let a=new l.kG(.16,.008,.05,10,1,1),b=a.attributes.position;for(let a=0;a<b.count;a++){let c=b.getX(a);b.setY(a,b.getY(a)+c*c*6)}return a.computeVertexNormals(),a}()),a,12,(a,b)=>{b.position.set((d()-.5)*.26,(d()-.5)*.22,(d()-.5)*.16),b.rotation.set(3*d(),3*d(),3*d()),b.scale.setScalar(.8+.6*d())},j(.14)))},po:()=>{let{arr:e,rnd:i}=aq(70,11),j=new Float32Array(210);for(let a=0;a<70;a++)j[3*a]=(i()-.5)*.3,j[3*a+1]=(i()-.5)*.12,j[3*a+2]=(i()-.5)*.3;let k=f(new l.ld);k.setAttribute("position",new l.f5(j,3)),k.setAttribute("aSemente",new l.f5(e,4));let m=g(ap(a.cor,30,.9));m.uniforms.uAltura.value=.3;let n=new l.sy(k,m);n.frustumCulled=!1,b.flutuantes.push(m),c.add(n);let o=g(new l.aV({color:"#f6eef0",roughness:.9,emissive:"#f6eef0",emissiveIntensity:.15}));c.add(h(f(new l.Pg(1,1)),o,9,(a,b)=>{b.position.set((d()-.5)*.2,(d()-.5)*.1,(d()-.5)*.2),b.scale.setScalar(.012+.012*d())}))}})[a.forma](),c}(c,a);return b.add(d),d})),d=new l.L0,e=c.map(a=>a.map(a=>new l.VQ().setFromObject(a).getBoundingSphere(d).radius));return{raiz:b,aglomerados:c,rec:a,raios:e}},[]);(0,g.useEffect)(()=>()=>{e.geos.forEach(a=>a.dispose()),e.mats.forEach(a=>a.dispose()),e.texs.forEach(a=>a.dispose()),e.instancias.forEach(a=>a.dispose())},[e]);let k=(0,g.useRef)(new l.cE),m=e.flutuantes;return(0,h.f)(e=>{let f=ag.notas;if(c.visible=f>.005,p.S.etiquetas[2]=p.S.etiquetas[5]=p.S.etiquetas[8]=0,!c.visible)return;let g=ag.t;for(let a=0;a<m.length;a++)m[a].uniforms.uTempo.value=g;for(let c=0;c<3;c++){let h=ar[c],i=ag.subida[c],l=ag.foco[c],m=1===c?-1:1;for(let n=0;n<3;n++){let o=d[c][n],q=as[n]+.12*g*m,r=(1-i)*2.6;o.position.set(Math.sin(q)*h.r,h.y-r,Math.cos(q)*h.r);let s=f*(.2+.8*i)*(.74+.26*l);if(o.scale.setScalar(Math.max(s,1e-4)),o.visible=s>.01,o.rotation.set((1-i)*2.2+.15*Math.sin(.5*g+n),.35*g+2*n+c,.12*Math.cos(.4*g+c)),c===ag.etiquetaCamada){let d=k.current;o.getWorldPosition(d),d.project(a);let g=Math.cos(q);p.S.etiquetas[3*n]=(.5*d.x+.5)*b.width;let h=j[c][n]*s*ag.escala*b.height/e.viewport.height;p.S.etiquetas[3*n+1]=(-(.5*d.y)+.5)*b.height-.85*h,p.S.etiquetas[3*n+2]=f*i*Math.min(1,Math.max(0,(g+.35)*2))}}}}),(0,f.jsx)("primitive",{object:c})}function au(){let a=(0,g.useMemo)(()=>{let a=function(){let{bandeja:a,tampa:b,parede:c,fita:d}=W,e=X(a.l,a.p,a.a,c,!0),f=X(b.l,b.p,b.a,c,!1),g=[],h=(a,b,c,d,e,f)=>{let h=new l.kG(a,b,c);h.translate(d,e,f),g.push(h)};h(d,b.a+.012,.006,0,b.a/2,b.p/2+.006),h(d,b.a+.012,.006,0,b.a/2,-b.p/2-.006),h(d,.006,b.p+.012,0,b.a+.006,0),h(d,.006,b.p+.012,0,-.006,0);let i=.3*b.a;h(b.l+.012,d,.006,0,i,b.p/2+.006),h(b.l+.012,d,.006,0,i,-b.p/2-.006),h(.006,d,b.p+.012,b.l/2+.006,i,0),h(.006,d,b.p+.012,-b.l/2-.006,i,0);let j=(0,z.M)(g);return g.forEach(a=>a.dispose()),{bandeja:e,tampa:f,fita:j}}(),b=new l.fa(.085,.02,8,28),c=new l.CQ(.84,.21);return{...a,laco:b,etiqueta:c}},[]),b=(0,g.useMemo)(()=>{let a=aa(512,128),b=ab(a);return{papel:new l.aV({color:"#d9c7a6",roughness:.88}),fita:new l.aV({color:"#8c6a3f",roughness:.35,metalness:.15}),etiqueta:new l.aV({map:b,transparent:!0,depthWrite:!1,roughness:.5}),canvas:a,tex:b}},[]);(0,g.useEffect)(()=>()=>{Object.values(a).forEach(a=>a.dispose()),b.papel.dispose(),b.fita.dispose(),b.etiqueta.dispose(),b.tex.dispose()},[a,b]);let c=(0,g.useRef)(null),d=(0,g.useRef)(null),e=(0,g.useRef)(""),i=(0,g.useRef)(!1);(0,g.useEffect)(()=>{_().then(()=>{i.current=!0,e.current=""})},[]),(0,h.f)(()=>{let a=c.current,f=d.current;if(!a||!f||(a.visible=ag.caixa>.01,!a.visible))return;if(e.current!==ag.caixaId){let a=o.u.caixas.find(a=>a.id===ag.caixaId)??o.u.caixas.find(a=>a.id===o.u.caixaPadrao);b.papel.color.set(a.cor),b.fita.color.set(a.fita),function(a,b,c,d){let e=a.getContext("2d");if(!e)return;e.clearRect(0,0,a.width,a.height),e.fillStyle=d,e.fillRect(0,0,a.width,a.height),e.strokeStyle=c,e.lineWidth=3,e.strokeRect(10,10,a.width-20,a.height-20),e.fillStyle=c,e.textAlign="center",e.textBaseline="middle";let f=a=>`400 ${a}px ${Y}`,g=ad(e,f,b.toUpperCase(),70,.86*a.width,10);e.font=f(g),ac(e,b.toUpperCase(),a.width/2,a.height/2,.14*g)}(b.canvas,o.X.nome,a.fita,a.cor),b.tex.needsUpdate=!0,e.current=ag.caixaId}let g=ag.caixa;a.scale.setScalar(.6+.4*g),a.position.y=-.03-(1-g)*.6;let h=ag.caixaAberta,i=h<.5?(0,n.l)(0,.5,h):1-(0,n.l)(.5,1,h);f.position.set(0,2.05*i+.02*(h>.5),-1.05*(0,n.l)(.3,1,h)),f.rotation.x=-.08*(0,n.l)(.6,1,h),a.rotation.y=ag.giroBase+ag.giroAuto});let j=W.tampa.a;return(0,f.jsxs)("group",{ref:c,visible:!1,children:[(0,f.jsx)("mesh",{geometry:a.bandeja,material:b.papel}),(0,f.jsxs)("group",{ref:d,children:[(0,f.jsx)("mesh",{geometry:a.tampa,material:b.papel}),(0,f.jsx)("mesh",{geometry:a.fita,material:b.fita}),(0,f.jsx)("mesh",{geometry:a.laco,material:b.fita,position:[-.08,j+.03,0],rotation:[Math.PI/2,.5,.4]}),(0,f.jsx)("mesh",{geometry:a.laco,material:b.fita,position:[.08,j+.03,0],rotation:[Math.PI/2,-.5,-.4]}),(0,f.jsx)("mesh",{geometry:a.etiqueta,material:b.etiqueta,position:[0,.62*j,W.tampa.p/2+.018]})]})]})}let av=`
  varying vec3 vMundo;
  varying float vChao;
  void main() {
    vec4 m = modelMatrix * vec4(position, 1.0);
    vMundo = m.xyz;
    vChao = smoothstep(0.35, 0.9, normal.y);
    gl_Position = projectionMatrix * viewMatrix * m;
  }
`,aw=`
  uniform vec3 uAlto;
  uniform vec3 uBaixo;
  uniform vec3 uChao;
  uniform vec3 uLuz;
  uniform vec3 uLiquido;
  uniform vec3 uCentro;
  uniform float uChaoY;
  uniform float uEscala;
  uniform float uSombra;
  uniform float uCaustica;
  uniform float uTempo;
  uniform float uFaixaX;
  varying vec3 vMundo;
  varying float vChao;

  float caustica(vec2 p, float t) {
    vec2 w = p + vec2(sin(p.y * 1.7 + t * 0.6), cos(p.x * 1.3 - t * 0.5)) * 0.65;
    float a = sin(w.x * 2.3 + t * 0.4) + sin(w.y * 2.9 - t * 0.33);
    float b = sin((w.x + w.y) * 1.7 + t * 0.52);
    float l = 1.0 - abs(a * 0.5 + b * 0.38);
    return pow(clamp(l, 0.0, 1.0), 9.0);
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    float h = clamp((vMundo.y - uChaoY) / 5.5, 0.0, 1.0);
    vec3 parede = mix(uBaixo, uAlto, smoothstep(0.0, 0.85, h));
    // faixa de luz vertical (softbox) atr\xe1s do frasco
    float dx = (vMundo.x - uFaixaX) / 1.15;
    float faixa = exp(-dx * dx) * smoothstep(0.0, 0.25, h) * (1.0 - smoothstep(0.35, 1.0, h));
    parede += uLuz * faixa * 0.11;
    // brilho baixo, rente ao horizonte
    parede += uLuz * 0.05 * (1.0 - smoothstep(0.0, 0.18, h));

    vec2 rel = (vMundo.xz - uCentro.xz) / max(uEscala, 0.001);
    float distParede = clamp((vMundo.z - -3.2) / 7.0, 0.0, 1.0);
    vec3 chao = mix(uBaixo, uChao, smoothstep(0.0, 0.6, distParede));
    // sombra de contato (elipse sob o frasco)
    float d2 = dot(rel * vec2(1.0, 1.7), rel * vec2(1.0, 1.7));
    chao *= 1.0 - uSombra * 0.75 * exp(-d2 / 0.42);
    // luz colorida que atravessa o l\xedquido e cai no ch\xe3o, deslocada para longe da luz principal
    vec2 rc = rel - vec2(0.5, 0.55);
    float m = exp(-dot(rc * vec2(1.0, 1.5), rc * vec2(1.0, 1.5)) / 0.55);
    float c = caustica(rel * 3.2, uTempo);
    chao += uLiquido * (0.35 * m + c * m * 1.6) * uCaustica;

    vec3 cor = mix(parede, chao, vChao);
    // pontilhado: evita faixas no degrad\xea escuro
    cor += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 2.0;
    gl_FragColor = vec4(cor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function ax(){let a=(0,g.useMemo)(()=>(function(a=-3.2,b=1.6,c=14,d=9,e=30){let f=[];f.push({z:c,y:0}),f.push({z:a+b,y:0});for(let c=1;c<16;c++){let d=c/16*(Math.PI/2);f.push({z:a+b-Math.sin(d)*b,y:b-Math.cos(d)*b})}f.push({z:a,y:b}),f.push({z:a,y:d});let g=[],h=[],i=e/2;f.forEach(a=>{g.push(-i,a.y,a.z,i,a.y,a.z)});for(let a=0;a<f.length-1;a++){let b=2*a;Q(h,g,b,b+1,b+3,0,1,1),Q(h,g,b,b+3,b+2,0,1,1)}let j=new l.ld;return j.setAttribute("position",new l.ki(g,3)),j.setIndex(h),j.computeVertexNormals(),j})(-3.2),[]),b=(0,g.useMemo)(()=>new l.Zg({vertexShader:av,fragmentShader:aw,uniforms:{uAlto:{value:new l.Es},uBaixo:{value:new l.Es},uChao:{value:new l.Es},uLuz:{value:new l.Es},uLiquido:{value:new l.Es},uCentro:{value:new l.cE},uChaoY:{value:-1},uEscala:{value:1},uSombra:{value:1},uCaustica:{value:1},uTempo:{value:0},uFaixaX:{value:.6}}}),[]),c=(0,g.useRef)(null),d=(0,g.useMemo)(()=>{let a=aa(1024,256),b=ab(a,!1),c=new l.p$({map:b,transparent:!0,depthWrite:!1,opacity:0,color:new l.Es("#ffffff")});return{canvas:a,textura:b,material:c,atual:"",alvo:""}},[]),e=(0,g.useRef)(null);return(0,g.useEffect)(()=>{let c=!0;return _().then(()=>{c&&(d.atual="")}),()=>{c=!1,a.dispose(),b.dispose(),d.textura.dispose(),d.material.dispose()}},[a,b,d]),(0,h.f)((a,f)=>{let g=b.uniforms;g.uAlto.value.copy(ag.alto),g.uBaixo.value.copy(ag.baixo),g.uChao.value.copy(ag.chaoCor),g.uLuz.value.copy(ag.luz),g.uLiquido.value.copy(ag.corLiquido),g.uCentro.value.set(ag.x,ag.chao,0),g.uChaoY.value=ag.chao,g.uEscala.value=ag.escala;let h=Math.exp(-(1.6*(Math.max(0,ag.y-ag.chao)/Math.max(ag.escala,.001))));g.uSombra.value=(0,n.w)(g.uSombra.value,h,4,f),g.uCaustica.value=(0,n.w)(g.uCaustica.value,h*(1-ag.caixa*(1-ag.caixaAberta)),4,f),g.uTempo.value=ag.t,g.uFaixaX.value=ag.x+(ag.retrato?.25:.55)*ag.escala,c.current&&(c.current.position.y=ag.chao);let i=e.current;if(i){let b=a.viewport.width;d.alvo!==ag.palavra&&(d.alvo=ag.palavra);let c=d.material,e=d.atual!==d.alvo;c.opacity=(0,n.w)(c.opacity,e?0:ag.retrato?.1:.11,e?9:2.5,f),e&&c.opacity<.01&&(!function(a,b){let c=a.getContext("2d");if(!c)return;c.clearRect(0,0,a.width,a.height),c.fillStyle="#ffffff",c.textAlign="center",c.textBaseline="middle";let d=a=>`400 ${a}px ${Y}`,e=ad(c,d,b,.86*a.height,.96*a.width,.08*a.height);c.font=d(e),ac(c,b,a.width/2,.54*a.height,.08*e)}(d.canvas,d.alvo),d.textura.needsUpdate=!0,d.atual=d.alvo),c.color.copy(ag.luz);let g=a.camera.position,h=(-1.5-g.z)/(0-g.z),j=ag.y+ag.escala*M*(ag.retrato?.42:.5),k=ag.retrato?0:ag.x,l=(ag.retrato?1.3*b:.6*b)*h;i.scale.set(l,l/4,1),i.position.set(g.x+(k-g.x)*h,g.y+(j-g.y)*h,-1.5)}}),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("mesh",{ref:c,geometry:a,material:b,renderOrder:-2}),(0,f.jsx)("mesh",{ref:e,material:d.material,renderOrder:-1,children:(0,f.jsx)("planeGeometry",{args:[1,1]})})]})}function ay(){let{qualidade:a,isMobile:b,reducedMotion:c}=(0,m.A)(),d="baixa"===a?260:b?700:1200,{geo:e,mat:i}=(0,g.useMemo)(()=>{let a=new l.ld;return a.setAttribute("position",new l.f5(new Float32Array(3*d),3)),a.setAttribute("aSemente",new l.f5(aq(d,7).arr,4)),{geo:a,mat:new l.Zg({uniforms:{uCor:{value:new l.Es("#ffffff")},uOpac:{value:.5},uIdade:{value:100},uIdadePos:{value:100},uOrigem:{value:new l.cE},uDir:{value:new l.cE(-.85,.32,.4).normalize()},uEscala:{value:1},uTam:{value:60},uPixel:{value:1}},vertexShader:`
      attribute vec4 aSemente;
      uniform float uIdade;
      uniform float uIdadePos;
      uniform vec3 uOrigem;
      uniform vec3 uDir;
      uniform float uEscala;
      uniform float uTam;
      uniform float uPixel;
      varying float vAlfa;
      void main() {
        float atraso = aSemente.x * 0.2;
        float vida = 1.3 + aSemente.y * 1.2;
        float idade = uIdade - atraso;
        float idadeP = min(uIdadePos - atraso, vida);
        float vivo = step(0.0, idade) * step(idade, vida);
        float k = clamp(idade / vida, 0.0, 1.0);
        vec3 r = normalize(vec3(aSemente.z - 0.5, aSemente.w - 0.5, fract(aSemente.x * 7.13) - 0.5) + 0.0001);
        float alcance = (1.0 - exp(-max(idadeP, 0.0) * 3.0)) / 3.0 * (0.7 + aSemente.w * 1.3);
        vec3 p = uOrigem + (uDir * alcance + r * (0.02 + max(idadeP, 0.0) * 0.26) * (0.3 + aSemente.y)) * uEscala;
        p.y += max(idadeP, 0.0) * max(idadeP, 0.0) * 0.06 * uEscala;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uTam * uPixel * (0.2 + k * 1.5) * uEscala / -mv.z * vivo;
        vAlfa = vivo * pow(1.0 - k, 1.5) * smoothstep(0.0, 0.06, idade);
      }
    `,fragmentShader:ao,transparent:!0,depthWrite:!1,blending:l.tq})}},[d]);return(0,g.useEffect)(()=>()=>(e.dispose(),i.dispose()),[e,i]),(0,h.f)(d=>{let e=i.uniforms,f=ag.idadeBorrifo-.18;e.uIdade.value=f,e.uIdadePos.value=c?.7:f,e.uOrigem.value.copy(ag.bico),e.uEscala.value=ag.escala,e.uPixel.value=d.viewport.dpr,e.uTam.value=d.size.height/900*(b?190:160),e.uDir.value.set(-.85,ag.retrato?.5:.3,.45).normalize(),e.uCor.value.copy(ag.luz).lerp(ag.corLiquido,.15),e.uOpac.value="baixa"===a?.45:.26}),(0,f.jsx)("points",{geometry:e,material:i,frustumCulled:!1,renderOrder:5})}function az(){let{isMobile:a}=(0,m.A)(),b=a?40:80,{geo:c,mat:d}=(0,g.useMemo)(()=>{let{arr:a,rnd:c}=aq(b,3),d=new Float32Array(3*b);for(let a=0;a<b;a++)d[3*a]=(c()-.5)*7,d[3*a+1]=0,d[3*a+2]=(c()-.5)*4-.5;let e=new l.ld;e.setAttribute("position",new l.f5(d,3)),e.setAttribute("aSemente",new l.f5(a,4));let f=ap("#ffffff",14,.4);return f.uniforms.uAltura.value=4,{geo:e,mat:f}},[b]);return(0,g.useEffect)(()=>()=>(c.dispose(),d.dispose()),[c,d]),(0,h.f)(a=>{d.uniforms.uTempo.value=ag.t,d.uniforms.uPixel.value=a.viewport.dpr,d.uniforms.uCor.value.copy(ag.luz)}),(0,f.jsx)("points",{geometry:c,material:d,frustumCulled:!1,position:[0,.2,0]})}let aA=new Map,aB=a=>{let b=aA.get(a);return b||(b=new l.Es(a),aA.set(a,b)),b};function aC(a,b,c){let d=aB(b);a.r+=d.r*c,a.g+=d.g*c,a.b+=d.b*c}let aD=o.J.map(a=>a.rotulo.toUpperCase());function aE(){let a=(0,i.f)(a=>a.scene);return(0,g.useEffect)(()=>{let b=a.onBeforeRender;return a.onBeforeRender=(a,b,c,d)=>{d&&!a.autoClear&&a.clear()},()=>{a.onBeforeRender=b}},[a]),null}function aF(){let{reducedMotion:a}=(0,m.A)(),b=(0,g.useRef)(!0),c=(0,g.useRef)(0),d=(0,g.useMemo)(()=>({alto:new l.Es,baixo:new l.Es,chao:new l.Es,luz:new l.Es,liq:new l.Es,v:new l.cE}),[]);return(0,h.f)((e,f)=>{let g=Math.min(f,.05),h=(0,p.j)(),i=!a&&!h.pausado;ag.movimento=i,i&&(ag.t+=g);let j=b.current||a,k=(a,b,c)=>j?b:(0,n.w)(a,b,c,g),{width:l,height:m}=e.viewport;ag.retrato=e.size.width<760||e.size.width/e.size.height<.9;let r=ag.retrato?ae:af,s=Math.max(0,Math.min(7,p.S.ativo)),t=r[s],u=(0,o.O)(h.capa),v=o.g[(0,q._)(s,h.capa,h.fragrancia)];ag.chao=r[0].y*m-r[0].h*m/2;let w=ag.caixa*(1-ag.caixaAberta),x=t.h*(1-(ag.retrato?.3:.36)*w),y=t.y*m-(ag.retrato?.03:.07)*w*m;0!==s&&i&&(y+=.01*Math.sin(.9*ag.t)*m),ag.x=k(ag.x,t.x*l,3),ag.y=k(ag.y,y-x*m/2,3),ag.escala=k(ag.escala,x*m/M,3),ag.giroBase=k(ag.giroBase,t.giro+(.3-t.giro)*w,2.5);let z=5===s;if(!p.S.arrastando&&(p.S.giro+=p.S.giroVel*g,p.S.giroVel*=Math.exp(-2.8*g),.01>Math.abs(p.S.giroVel)&&(p.S.giroVel=0),z&&.4>Math.abs(p.S.giroVel))){let a=Math.round(p.S.giro/(2*Math.PI))*Math.PI*2;p.S.giro=k(p.S.giro,a,3)}let A=i&&!z?.24*Math.sin(.32*ag.t)+.08:0;c.current=k(c.current,A,2),ag.giroAuto=p.S.giro+c.current;let B=performance.now()/1e3-p.S.borrifoT;ag.idadeBorrifo=B;let C=B<0?0:B<.2?B/.2:B<1.6?1:(0,n.Y)(1-(B-1.6)/.5);1===s&&(C=Math.max(C,a?+(p.S.cap[1]>.12):(0,n.l)(.04,.24,p.S.cap[1]))),6===s&&1===p.S.passoCasa&&(C=1),ag.tampa=k(ag.tampa,C,7),ag.aperto=B>.12&&B<.42?Math.sin((B-.12)/.3*Math.PI):0,ag.inclinacao=k(ag.inclinacao,-.05*ag.aperto,8),d.liq.copy(aB(v.liquido));let D=v.nivel;if(4===s&&p.S.misturaAtiva){d.liq.setRGB(0,0,0);for(let a=0;a<3;a++)aC(d.liq,o.g[o.f[a]].liquido,p.S.mistura[a]);D=.78}let E=0;if(6===s){let b=p.S.casaP;if(0===p.S.passoCasa&&(D=v.nivel+(.1-v.nivel)*(a?0:(0,n.l)(.55,1,b))),1===p.S.passoCasa&&(D=.1+(v.nivel-.1)*(a?1:(0,n.l)(.1,.8,b)),E=+(!a&&b>.06&&b<.82)),2===p.S.passoCasa&&!a){let a=2.999*b,c=Math.floor(a),e=(0,n.l)(.6,1,a-c);d.liq.copy(aB(o.g[o.f[c]].liquido)).lerp(aB(o.g[o.f[Math.min(2,c+1)]].liquido),e)}}ag.corLiquido.lerp(d.liq,j?1:1-Math.exp(-4*g)),ag.nivel=6===s?j?D:(0,n.w)(ag.nivel,D,9,g):k(ag.nivel,D,3),ag.jato=(0,n.w)(ag.jato,E,8,g);let F=v.paleta,G=v.palavra;0===s?(F=u.paleta,G=u.palavra):2===s&&p.S.camada>=0&&p.S.camada<=2&&(F=o.J[p.S.camada].paleta,G=aD[p.S.camada]),d.alto.copy(aB(F.alto)),d.baixo.copy(aB(F.baixo)),d.chao.copy(aB(F.chao)),d.luz.copy(aB(F.luz));let H=F.intensidade;if(4===s&&p.S.misturaAtiva){d.alto.setRGB(0,0,0),d.baixo.setRGB(0,0,0),d.chao.setRGB(0,0,0),d.luz.setRGB(0,0,0),H=0;let a=0;for(let b=0;b<3;b++){let c=o.g[o.f[b]].paleta,e=p.S.mistura[b];e>p.S.mistura[a]&&(a=b),aC(d.alto,c.alto,e),aC(d.baixo,c.baixo,e),aC(d.chao,c.chao,e),aC(d.luz,c.luz,e),H+=c.intensidade*e}G=o.g[o.f[a]].palavra}let I=j?1:1-Math.exp(-2.4*g);ag.alto.lerp(d.alto,I),ag.baixo.lerp(d.baixo,I),ag.chaoCor.lerp(d.chao,I),ag.luz.lerp(d.luz,I),ag.intensidade=j?H:(0,n.w)(ag.intensidade,H,2.4,g),ag.palavra=G,ag.notas=k(ag.notas,+(2===s),4);for(let b=0;b<3;b++){let c=0;2===s&&(p.S.camada>b?c=1:p.S.camada===b&&(c=a?1:(0,n.l)(0,.42,p.S.camadaP))),ag.subida[b]=j?c:(0,n.w)(ag.subida[b],c,7,g);let d=2===s?p.S.camada===b?1:.8*(3===p.S.camada):0;ag.foco[b]=k(ag.foco[b],d,4)}ag.etiquetaCamada=2===s&&p.S.camada>=0&&p.S.camada<=2?p.S.camada:-1;let J=0===s&&!!u.caixa,K="nenhuma"!==h.presente&&(5===s||7===s);ag.caixa=k(ag.caixa,J||K?1:0,5),K?ag.caixaId=h.presente:J&&u.caixa&&(ag.caixaId=u.caixa);let L=J&&!K?1:+!!h.caixaAberta;ag.caixaAberta=k(ag.caixaAberta,L,2.6);let N=e.camera,O=i&&!ag.retrato?.22*p.S.ponteiro.x:0,P=i&&!ag.retrato?-(.1*p.S.ponteiro.y):0;N.position.x=k(N.position.x,O,2),N.position.y=k(N.position.y,1+P,2),N.lookAt(0,.08,0),d.v.set(ag.x,ag.y+ag.escala*M/2,0).project(N),p.S.tela.x=(.5*d.v.x+.5)*e.size.width,p.S.tela.y=(-(.5*d.v.y)+.5)*e.size.height,p.S.tela.raio=ag.escala*M/m*e.size.height*.55,p.S.tela.ok=3!==s,b.current&&(b.current=!1,(0,p.P)({cenaPronta:!0}))}),null}function aG(){let a=(0,g.useRef)(null);return(0,h.f)(()=>{a.current&&(a.current.color.copy(ag.luz),a.current.intensity=ag.intensidade)}),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("ambientLight",{intensity:.28}),(0,f.jsx)("directionalLight",{ref:a,position:[-3.5,4,3],intensity:2.2}),(0,f.jsx)("directionalLight",{position:[3.5,2.5,-3],intensity:1.4,color:"#ffffff"})]})}function aH(){let{qualidade:a}=(0,m.A)();return(0,f.jsxs)(j.f,{resolution:"alta"===a?256:128,frames:1,children:[(0,f.jsx)(k.f,{form:"rect",intensity:2.6,position:[-4,1.5,.6],"rotation-y":Math.PI/2,scale:[.8,7,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:2.2,position:[4,1,1],"rotation-y":-Math.PI/2,scale:[.8,7,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:1.6,position:[0,5,0],"rotation-x":Math.PI/2,scale:[7,2,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:.8,position:[0,.5,-6],scale:[10,2,1],color:"#e8dcc6"})]})}a.s(["default",0,function(){let{qualidade:a,reducedMotion:b}=(0,m.A)(),c=(0,p.L)(a=>a.pausado);return(0,g.useEffect)(()=>{ag.t=0},[]),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(aE,{}),(0,f.jsx)(aF,{}),(0,f.jsx)(aG,{}),(0,f.jsx)(aH,{}),(0,f.jsx)(ax,{}),(0,f.jsxs)(am,{children:[(0,f.jsx)(at,{}),(0,f.jsx)(au,{})]}),(0,f.jsx)(ay,{}),"alta"===a&&!b&&!c&&(0,f.jsx)(az,{})]})}],74652)}]);