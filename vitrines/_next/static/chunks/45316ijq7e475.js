(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,74652,a=>{"use strict";var b,c,d,e,f=a.i(43476),g=a.i(71645),h=a.i(98903),i=a.i(38408),j=a.i(43257),k=a.i(48455),l=a.i(90072);a.i(67697);var m=a.i(45684),n=a.i(8263),o=a.i(85087),p=a.i(73553),q=a.i(25329),r=a.i(62089),s=a.i(31067),t=l,u=a.i(48823);function v(a,b,c){let d=(0,i.f)(a=>a.size),e=(0,i.f)(a=>a.viewport),f="number"==typeof a?a:d.width*e.dpr,h="number"==typeof b?b:d.height*e.dpr,j=("number"==typeof a?c:a)||{},{samples:k=0,depth:m,...n}=j,o=null!=m?m:j.depthBuffer,p=g.useMemo(()=>{let a=new l.qL(f,h,{minFilter:l.VV,magFilter:l.VV,type:l.HN,...n});return o&&(a.depthTexture=new l.ei(f,h,l.h5)),a.samples=k,a},[]);return g.useLayoutEffect(()=>{p.setSize(f,h),k&&(p.samples=k)},[k,p,f,h]),g.useEffect(()=>()=>p.dispose(),[]),p}var w=l;let x=(b={},c="void main() { }",d="void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); discard;  }",(e=class extends w.Zg{constructor(a){for(let e in super({vertexShader:c,fragmentShader:d,...a}),b)this.uniforms[e]=new w.MY(b[e]),Object.defineProperty(this,e,{get(){return this.uniforms[e].value},set(a){this.uniforms[e].value=a}});this.uniforms=w.SP.clone(this.uniforms)}}).key=w.rB.generateUUID(),e);class y extends t.Ox{constructor(a=6,b=!1){super(),this.uniforms={chromaticAberration:{value:.05},transmission:{value:0},_transmission:{value:1},transmissionMap:{value:null},roughness:{value:0},thickness:{value:0},thicknessMap:{value:null},attenuationDistance:{value:1/0},attenuationColor:{value:new t.Es("white")},anisotropicBlur:{value:.1},time:{value:0},distortion:{value:0},distortionScale:{value:.5},temporalDistortion:{value:0},buffer:{value:null}},this.onBeforeCompile=c=>{var d;c.uniforms={...c.uniforms,...this.uniforms},(null!=(d=this.anisotropy)?d:0)>0&&(c.defines.USE_ANISOTROPY=""),b?c.defines.USE_SAMPLER="":c.defines.USE_TRANSMISSION="",c.fragmentShader=`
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
`)},Object.keys(this.uniforms).forEach(a=>Object.defineProperty(this,a,{get:()=>this.uniforms[a].value,set:b=>this.uniforms[a].value=b}))}}let z=g.forwardRef(({buffer:a,transmissionSampler:b=!1,backside:c=!1,side:d=t.de,transmission:e=1,thickness:f=0,backsideThickness:i=0,backsideEnvMapIntensity:j=1,samples:k=10,resolution:l,backsideResolution:m,background:n,anisotropy:o,anisotropicBlur:p,...q},r)=>{let w,z,A,B;(0,u.f)({MeshTransmissionMaterial:y});let C=g.useRef(null),[D]=g.useState(()=>new x),E=null!=m?m:l,F=v(E,E),G=v(l,l);return(0,h.f)(a=>{let e=C.current;if(e.uniforms.time.value=a.clock.elapsedTime,e.uniforms.buffer.value===G.texture&&!b){var g;(B=null==(g=e.__r3f)||null==(g=g.parent)?void 0:g.object)&&e.visible&&0!==e.uniforms._transmission.value&&(A=a.gl.toneMapping,w=a.scene.background,z=e.envMapIntensity,a.gl.toneMapping=t.rK,n&&(a.scene.background=n),B.material=D,c&&(a.gl.setRenderTarget(F),a.gl.render(a.scene,a.camera),B.material=e,e.uniforms.buffer.value=F.texture,e.uniforms.thickness.value=i,e.side=t.tw,d!==t.tw&&(e.needsUpdate=!0),e.envMapIntensity=j),a.gl.setRenderTarget(G),a.gl.render(a.scene,a.camera),B.material=e,e.uniforms.thickness.value=f,e.side=d,c&&d!==t.tw&&(e.needsUpdate=!0),e.uniforms.buffer.value=G.texture,e.envMapIntensity=z,a.scene.background=w,a.gl.setRenderTarget(null),a.gl.toneMapping=A)}}),g.useImperativeHandle(r,()=>C.current,[]),g.createElement("meshTransmissionMaterial",(0,s.f)({args:[k,b],ref:C},q,{buffer:a||G.texture,_transmission:e,anisotropicBlur:null!=p?p:o,transmission:b?e:0,thickness:f,side:d}))});var A=a.i(52260);let B=1,C=.62,D=.13,E=1.22,F=.14,G=.055,H=.1,I=.25,J=1.1,K={raio:.15,altura:.12},L={raio:.095,altura:.12},M={largura:.7,altura:.36,profundidade:.52},N=1.72;function O(a,b,c){let d=a/2,e=b/2;return[{x:d-c,z:e},{x:d,z:e-c},{x:d,z:-e+c},{x:d-c,z:-e},{x:-d+c,z:-e},{x:-d,z:-e+c},{x:-d,z:e-c},{x:-d+c,z:e}]}function P(a){return a.map((b,c)=>{let d=a[(c+1)%a.length],e=d.x-b.x,f=d.z-b.z,g=Math.hypot(e,f)||1,h=f/g,i=-e/g;return h*((b.x+d.x)/2)+i*((b.z+d.z)/2)<0&&(h=-h,i=-i),{x:h,z:i}})}function Q(a,b,c){let d=a.length;return a.map((a,e)=>{let f=b[(e-1+d)%d],g=b[e],h=c/(1+f.x*g.x+f.z*g.z);return{x:a.x-(f.x+g.x)*h,z:a.z-(f.z+g.z)*h}})}function R(a,b,c,d,e,f,g,h){let i=b[3*c],j=b[3*c+1],k=b[3*c+2],l=b[3*d]-i,m=b[3*d+1]-j,n=b[3*d+2]-k,o=b[3*e]-i,p=b[3*e+1]-j,q=b[3*e+2]-k;(m*q-n*p)*f+(n*o-l*q)*g+(l*p-m*o)*h>=0?a.push(c,d,e):a.push(c,e,d)}function S(a){let b=a.passosCurva??10,c=O(a.largura,a.profundidade,a.chanfro),d=P(c),e=[];if(a.raioBase>0)for(let c=0;c<=b;c++){let d=c/b*(Math.PI/2);e.push({y:a.raioBase-a.raioBase*Math.cos(d),recuo:a.raioBase-a.raioBase*Math.sin(d),h:Math.sin(d),v:-Math.cos(d)})}else e.push({y:0,recuo:0,h:1,v:0});if(a.raioTopo>0)for(let c=0;c<=b;c++){let d=c/b*(Math.PI/2);e.push({y:a.altura-a.raioTopo+a.raioTopo*Math.sin(d),recuo:a.raioTopo-a.raioTopo*Math.cos(d),h:Math.cos(d),v:Math.sin(d)})}else e.push({y:a.altura,recuo:0,h:1,v:0});let f=[],g=[],h=[],i=[],j=c.length,k=e.map(a=>Q(c,d,a.recuo)),m=a.suavizarChanfro??0,n=(a,b)=>{let c=a.x*(1-m)+b.x*m,d=a.z*(1-m)+b.z*m,e=Math.hypot(c,d)||1;return{x:c/e,z:d/e}};for(let b=0;b<j;b++){let c=d[b],l=m>0&&b%2==0,o=l?n(c,d[(b-1+j)%j]):c,p=l?n(c,d[(b+1)%j]):c,q=f.length/3;e.forEach((c,d)=>{let e=k[d];for(let[a,d]of[[e[b],o],[e[(b+1)%j],p]]){let b=Math.hypot(d.x*c.h,c.v,d.z*c.h)||1;f.push(a.x,c.y,a.z),g.push(d.x*c.h/b,c.v/b,d.z*c.h/b)}h.push(b/j,c.y/a.altura,(b+1)/j,c.y/a.altura)});for(let a=0;a<e.length-1;a++){let b=q+2*a,c=b+1,d=b+2,h=b+3,j=g[3*b],k=g[3*b+1],l=g[3*b+2];1e-6>Math.abs(f[3*b+1]-f[3*d+1])&&e[a].recuo===e[a+1].recuo||(R(i,f,b,c,h,j,k,l),R(i,f,b,h,d,j,k,l))}}let o=(b,c)=>{let d=k[b],l=e[b].y,m=f.length/3;f.push(0,l,0),g.push(0,c,0),h.push(.5,.5),d.forEach(b=>{f.push(b.x,l,b.z),g.push(0,c,0),h.push(.5+b.x/a.largura,.5+b.z/a.profundidade)});for(let a=0;a<j;a++)R(i,f,m,m+1+a,m+1+(a+1)%j,0,c,0)};!1!==a.tampaTopo&&o(e.length-1,1),!1!==a.tampaBase&&o(0,-1);let p=new l.ld;return p.setAttribute("position",new l.ki(f,3)),p.setAttribute("normal",new l.ki(g,3)),p.setAttribute("uv",new l.ki(h,2)),p.setIndex(i),p.computeBoundingSphere(),p}function T(){return S({largura:B,profundidade:C,chanfro:D,altura:E,raioTopo:F,raioBase:G,passosCurva:16,suavizarChanfro:.85})}function U(a,b,c){let d=a.attributes.position,e=new Float32Array(3*d.count);for(let a=0;a<d.count;a++){let f=b+(c-b)*Math.min(1,Math.max(0,d.getY(a)));e[3*a]=e[3*a+1]=e[3*a+2]=f}return a.setAttribute("color",new l.f5(e,3)),a}function V(a){return{largura:B-2*a.parede,profundidade:C-2*a.parede,chanfro:D-a.parede*(2-Math.SQRT2)}}function W(a={parede:H}){return U(S({...V(a),altura:1,raioTopo:0,raioBase:a.raioBase??0,passosCurva:6,tampaTopo:!1,suavizarChanfro:a.suavizarChanfro}),.5,1)}function X(a={parede:H}){let b=V(a),c=O(b.largura,b.profundidade,b.chanfro),d=P(c),e=Q(c,d,.035),f=[0,-.022,0];c.forEach(a=>f.push(a.x,0,a.z)),e.forEach(a=>f.push(a.x,-.016,a.z));let g=c.length,h=[];for(let a=0;a<g;a++){let b=(a+1)%g,c=1+a,d=1+b,e=1+g+a,i=1+g+b;R(h,f,0,e,i,0,1,0),R(h,f,e,c,d,0,1,0),R(h,f,e,d,i,0,1,0)}let i=new l.ld;if(i.setAttribute("position",new l.ki(f,3)),i.setIndex(h),i.computeVertexNormals(),void 0===a.brilhoBorda)return U(i,1.15,1.15);let j=new Float32Array((1+2*g)*3).fill(1);for(let b=1;b<=g;b++)j[3*b]=j[3*b+1]=j[3*b+2]=a.brilhoBorda;return i.setAttribute("color",new l.f5(j,3)),i}function Y(){let{largura:a,altura:b,profundidade:c}=M,d=new l.Gu(1,56,36),e=d.attributes.position,f=new l.cE;for(let d=0;d<e.count;d++){var g,h,i;f.fromBufferAttribute(e,d);let j=1+.045*(g=1.4*f.x,.5*Math.sin(2.1*g+1.3*(h=1.4*f.y))+.3*Math.sin(3.7*h-2.2*(i=1.4*f.z)+1.7)+.2*Math.sin(5.3*i+4.1*g+.4));f.multiplyScalar(j),f.y<-.45&&(f.y=-.45+(f.y+.45)*.25),f.set(f.x*a/2,(f.y+.45)*b/1.45,f.z*c/2),e.setXYZ(d,f.x,f.y,f.z)}return d.computeVertexNormals(),d}let Z={bandeja:{l:1.26,p:.88,a:.34},tampa:{l:1.32,p:.94,a:1.92},parede:.022,fita:.09};function $(a,b,c,d,e){let f=[],g=(a,b,c,d,e,g)=>{let h=new l.kG(a,b,c);h.translate(d,e,g),f.push(h)},h=e?d/2:c-d/2;g(a,d,b,0,h,0),g(a,c,d,0,c/2,b/2-d/2),g(a,c,d,0,c/2,-b/2+d/2),g(d,c,b-2*d,a/2-d/2,c/2,0),g(d,c,b-2*d,-a/2+d/2,c/2,0);let i=(0,A.M)(f);return f.forEach(a=>a.dispose()),i}let _="'Italiana', 'Cormorant Garamond Variable', Georgia, serif",aa="'Cormorant Garamond Variable', Georgia, serif",ab="'Manrope Variable', 'Inter Variable', system-ui, sans-serif";function ac(){return"u"<typeof document||!document.fonts?Promise.resolve():Promise.all([document.fonts.load(`120px ${_}`,"MARÉ Âmbar"),document.fonts.load(`italic 600 80px ${aa}`,"Ana"),document.fonts.load(`600 24px ${ab}`,"SAL & NÉROLI")]).catch(()=>void 0)}function ad(a,b){let c=document.createElement("canvas");return c.width=a,c.height=b,c}function ae(a,b=!0){let c=new l.Nk(a);return b&&(c.colorSpace=l.nj),c.anisotropy=4,c}function af(a,b,c,d,e){let f=[...b].map(b=>a.measureText(b).width),g=f.reduce((a,b)=>a+b,0)+e*(f.length-1),h=c-g/2,i=a.textAlign;return a.textAlign="left",[...b].forEach((b,c)=>{a.fillText(b,h,d),h+=f[c]+e}),a.textAlign=i,g}function ag(a,b,c,d,e,f=0){let g=d;for(let h=0;h<30&&(a.font=b(g),!(a.measureText(c).width+f*Math.max(0,[...c].length-1)*(g/d)<=e));h++)g*=.92;return g}function ah(a,b){let c=a.getContext("2d");if(!c)return;c.setTransform(1,0,0,1,0,0),c.clearRect(0,0,a.width,a.height);let d=a.width/512;if(c.setTransform(d,0,0,d,0,0),c.fillStyle=b.cor,c.textAlign="center",c.textBaseline="alphabetic",c.shadowColor="rgba(0,0,0,0.28)",c.shadowBlur=3,c.shadowOffsetY=1,b.nome){var e,f;let a,d,g,h,i;c.font=`600 22px ${ab}`,af(c,b.marca.toUpperCase(),256,74,7),c.fillRect(234,98,44,1.5),e=c,d=(a=(f=b.nome).toUpperCase().split(" ")).length>1&&f.length>8?a:[f.toUpperCase()],h=ag(e,g=a=>`400 ${a}px ${_}`,d.reduce((a,b)=>a.length>b.length?a:b),d.length>1?88:128,430.08,6),e.font=g(h),i=d.length>1?210:236,d.forEach(a=>{af(e,a,256,i,.06*h),i+=1.02*h})}else{let a=a=>`400 ${a}px ${_}`,d=b.marca.toUpperCase(),e=ag(c,a,d,64,430.08,6);c.font=a(e),af(c,d,256,226,.12*e),c.fillRect(234,262,44,1.5)}c.font=`italic 500 34px ${aa}`,c.fillText(b.tipo,256,330),c.font=`500 19px ${ab}`,af(c,b.volume.toUpperCase(),256,368,5),function(a,b){let c=b.gravacao.trim();if(c){if(a.shadowBlur=2,"italica"===b.estilo){let b=a=>`italic 600 ${a}px ${aa}`,d=ag(a,b,c,84,409.6);a.font=b(d),a.fillText(c,256,505+.25*d)}else{let b=a=>`400 ${a}px ${_}`,d=c.toUpperCase(),e=ag(a,b,d,66,409.6,8);a.font=b(e),af(a,d,256,505+.3*e,.12*e)}a.shadowBlur=0,a.globalAlpha=.7,a.fillRect(92.16,430,327.68,1.2),a.fillRect(92.16,572,327.68,1.2),a.globalAlpha=1}}(c,b),c.setTransform(1,0,0,1,0,0)}function ai(a){let b=a.getContext("2d");if(!b)return;let c=a.width,d=b.createLinearGradient(0,0,c,c);d.addColorStop(0,"#d9cfbf"),d.addColorStop(1,"#c4b6a0"),b.fillStyle=d,b.fillRect(0,0,c,c);for(let a=0;a<26;a++){let d=37*a%c+6*Math.sin(a);b.strokeStyle=`rgba(${150+a%3*20}, ${135+a%4*10}, 110, 0.18)`,b.lineWidth=1+a%3,b.beginPath(),b.moveTo(0,d);for(let e=0;e<=c;e+=16)b.lineTo(e,d+4*Math.sin(.03*e+a));b.stroke()}for(let a=0;a<420;a++){let d=97.13*a%c,e=(61.7*a+40*Math.sin(a))%c;b.fillStyle=`rgba(90, 78, 60, ${.12+a%5*.04})`,b.beginPath(),b.ellipse(d,Math.abs(e),.8+a%4*.7,.6+a%3*.4,0,0,2*Math.PI),b.fill()}}let aj=[{x:0,y:.155,h:.4,giro:-.42},{x:0,y:.155,h:.31,giro:-.22},{x:0,y:.13,h:.26,giro:0},{x:0,y:.25,h:.25,giro:-.3},{x:0,y:.215,h:.33,giro:0},{x:0,y:.15,h:.3,giro:-.25},{x:0,y:.315,h:.17,giro:-.3}],ak=[{x:.17,y:-.01,h:.62,giro:-.45},{x:.2,y:-.04,h:.56,giro:-.22},{x:.17,y:.04,h:.44,giro:0},{x:.2,y:.02,h:.55,giro:-.3},{x:.19,y:0,h:.68,giro:0},{x:.19,y:0,h:.58,giro:-.25},{x:.2,y:.02,h:.54,giro:-.3}],al={x:0,y:.055,h:.2,espaco:.31,lado:.43,passoLado:.12,hLado:.15},am={x:.2,y:-.13,h:.38,espaco:.16,lado:.19,passoLado:.085,hLado:.26},an={retrato:!0,t:0,movimento:!0,x:0,y:0,escala:1,giroBase:0,giroAuto:0,inclinacao:0,chao:-1,tampa:0,aperto:0,idadeBorrifo:100,corLiquido:new l.Es("#3f93b8"),nivel:.8,jato:0,alto:new l.Es("#06141d"),baixo:new l.Es("#16465c"),chaoCor:new l.Es("#1d3e4b"),luz:new l.Es("#cfeeff"),intensidade:2.2,palavra:"MARÉ",notas:0,subida:[0,0,0],destaque:[0,0,0],holofote:0,irmaos:Array.from({length:p.X},()=>({x:0,y:0,escala:0,giro:-.35,brilho:1,visivel:!1})),naTela:!1,caixa:0,caixaAberta:1,caixaId:"areia",bico:new l.cE};function ao(a,b,c,d){return a.includes(b),a.replace(b,c)}function ap(a){let b=new l.Ox({color:"#000000",roughness:.04,metalness:0,ior:1.5,specularIntensity:1,clearcoat:.3,clearcoatRoughness:.03,envMapIntensity:a.reflexo,transparent:!0,depthWrite:!1,blending:l.UM,blendEquation:l.qR,blendSrc:l.Vt,blendDst:l.oL}),c={uAlfaFrente:{value:a.alfaFrente},uAlfaBorda:{value:a.alfaBorda},uTinta:{value:new l.Es(a.tinta)},uBorda:{value:a.borda},uPotencia:{value:a.potencia},uFundo:{value:a.fundo},uOmbro:{value:a.ombro},uAlfaGrosso:{value:a.alfaGrosso},uCorFundo:{value:new l.Es("#3f93b8")}};return b.onBeforeCompile=a=>{Object.assign(a.uniforms,c),a.vertexShader=ao(a.vertexShader,"void main() {","varying float vAltura;\nvoid main() {","vidro/vert"),a.vertexShader=ao(a.vertexShader,"#include <begin_vertex>","#include <begin_vertex>\nvAltura = transformed.y;","vidro/vert"),a.fragmentShader=ao(a.fragmentShader,"void main() {",`uniform float uAlfaFrente;
uniform float uAlfaBorda;
uniform vec3 uTinta;
uniform float uBorda;
uniform float uPotencia;
uniform float uFundo;
uniform float uOmbro;
uniform float uAlfaGrosso;
uniform vec3 uCorFundo;
varying float vAltura;
void main() {`,"vidro/frag"),a.fragmentShader=ao(a.fragmentShader,"#include <opaque_fragment>",`float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), uPotencia);
float alfa = mix(uAlfaFrente, uAlfaBorda, fr);
// espessura por gradiente (sem linha): fundo grosso embaixo, ombro em cima
float fundo = 1.0 - smoothstep(uFundo * 0.55, uFundo + 0.015, vAltura);
float ombro = smoothstep(uOmbro, uOmbro + 0.12, vAltura) * 0.55;
float grosso = max(fundo, ombro);
alfa = mix(alfa, max(alfa, uAlfaGrosso), grosso);
// reflexo (soma) + tinta (pr\xe9-multiplicada pelo alfa) + cor do l\xedquido no fundo + luz de borda
// na borda rasante o vidro grosso reflete o pr\xf3prio interior (escuro): o reflexo do ambiente cede
vec3 cor = outgoingLight * mix(1.0, 0.35, fr) + uTinta * alfa + uCorFundo * fundo * 0.1 + vec3(uBorda) * fr;
gl_FragColor = vec4(cor, alfa);`,"vidro/frag")},b.customProgramCacheKey=()=>"perfume-vidro-baixo",b.userData.uniforms=c,b}function aq(a){let b=new l.aV({color:"#3f93b8",roughness:.9,metalness:0,envMapIntensity:.25,vertexColors:!0,transparent:!0,opacity:a.opacidade}),c={uAbsorcao:{value:a.absorcao}};return b.onBeforeCompile=a=>{Object.assign(a.uniforms,c),a.vertexShader=ao(a.vertexShader,"void main() {","varying float vVertical;\nvoid main() {","liquido/vert"),a.vertexShader=ao(a.vertexShader,"#include <beginnormal_vertex>","#include <beginnormal_vertex>\nvVertical = objectNormal.y;","liquido/vert"),a.fragmentShader=ao(a.fragmentShader,"void main() {","uniform float uAbsorcao;\nvarying float vVertical;\nvoid main() {","liquido/frag"),a.fragmentShader=ao(a.fragmentShader,"#include <opaque_fragment>",`// absor\xe7\xe3o s\xf3 nas faces laterais (a superf\xedcie de cima n\xe3o escurece)
float lado = 1.0 - clamp(abs(vVertical), 0.0, 1.0);
float fr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 1.6) * lado;
vec3 cor = diffuseColor.rgb * 0.6 * (1.0 - uAbsorcao * fr) + outgoingLight * 0.12;
// superf\xedcie de cima (menisco): vista atrav\xe9s do ombro ela some quase toda — fica a linha clara
// da borda (cor por v\xe9rtice) e um v\xe9u leve, em vez de uma "tampa" chapada sobre o l\xedquido
float cima = smoothstep(0.6, 1.0, vVertical);
gl_FragColor = vec4(cor, mix(mix(diffuseColor.a, 1.0, fr * 0.5), diffuseColor.a * 0.45, cima));`,"liquido/frag")},b.customProgramCacheKey=()=>"perfume-liquido-baixo",b}let ar=E-.01,as=ar+K.altura,at=as-.02,au={parede:.045,raioBase:.05,suavizarChanfro:.85,brilhoBorda:2.2};function av({children:a}){let{qualidade:b,isMobile:c}=(0,m.A)(),d="alta"===b,e=(0,g.useMemo)(()=>({vidro:T(),liquido:W(),menisco:X(),liquidoBaixa:W(au),meniscoBaixa:X(au),seixo:Y(),tubo:new l.o1(.011,.011,1,10,1,!0),colar:new l.o1(K.raio,1.04*K.raio,K.altura,40),friso:new l.fa(1.02*K.raio,.008,8,40),atuador:new l.o1(L.raio,L.raio,L.altura,32),bico:new l.x5(.018,16),jato:new l.o1(.012,.016,1,10,1,!0),rotulo:new l.CQ(.66,.825)}),[]),j=(0,g.useMemo)(()=>{let a=ad(256,256);ai(a);let b=ae(a),c=ad(768,960),d=ae(c);return{liquido:new l.Ox({color:"#3f93b8",roughness:.08,metalness:0,clearcoat:1,emissive:"#3f93b8",emissiveIntensity:.1,envMapIntensity:1.3,vertexColors:!0}),jato:new l.aV({color:"#3f93b8",roughness:.1,emissive:"#3f93b8",emissiveIntensity:.4}),tubo:new l.aV({color:"#dfe7ea",roughness:.25}),metal:new l.Ox({color:"#cdb68e",metalness:1,roughness:.32,anisotropy:.7,envMapIntensity:1.4}),bico:new l.p$({color:"#1a1410"}),pedra:new l.aV({map:b,roughness:.86,metalness:0,envMapIntensity:.7}),pedraTex:b,rotuloCanvas:c,rotuloTex:d,rotulo:new l.aV({map:d,emissiveMap:d,emissive:new l.Es("#ffffff"),emissiveIntensity:.32,transparent:!0,depthWrite:!1,roughness:.45,polygonOffset:!0,polygonOffsetFactor:-2}),vidroBaixo:ap({alfaFrente:.04,alfaBorda:.86,tinta:"#0b2a33",borda:.05,potencia:2.4,reflexo:1.5,fundo:I,ombro:J-.02,alfaGrosso:.65}),liquidoBaixo:aq({opacidade:.9,absorcao:.5})}},[]);(0,g.useEffect)(()=>()=>{Object.values(e).forEach(a=>a.dispose()),j.liquido.dispose(),j.jato.dispose(),j.tubo.dispose(),j.metal.dispose(),j.bico.dispose(),j.pedra.dispose(),j.pedraTex.dispose(),j.rotulo.dispose(),j.rotuloTex.dispose(),j.vidroBaixo.dispose(),j.liquidoBaixo.dispose()},[e,j]),(0,g.useEffect)(()=>{j.liquido.transparent=!0,j.liquido.opacity=.7,j.liquido.needsUpdate=!0},[j]);let k=(0,i.f)(a=>a.gl);(0,g.useEffect)(()=>{j.rotuloTex.anisotropy=Math.min(8,k.capabilities.getMaxAnisotropy()),j.rotuloTex.needsUpdate=!0},[k,j]);let n=(0,p.L)(a=>a.fragrancia),s=(0,p.L)(a=>a.gravacao),t=(0,p.L)(a=>a.estilo),u=(0,p.L)(a=>a.capa),v=(0,p.L)(a=>a.ativo),w=(0,q._)(v,u,n),x=(0,p.L)(a=>a.ativo===r.u.quiz&&!a.resultado&&a.respostas.length>0);(0,g.useEffect)(()=>{let a=!0,b=o.g[w],c=()=>{ah(j.rotuloCanvas,{marca:o.Y.nome,nome:x?"":b.nome,tipo:b.tipo,volume:b.volume,cor:x?"#f6f1e7":b.rotulo,gravacao:s,estilo:t}),j.rotuloTex.needsUpdate=!0};return c(),ac().then(()=>a&&c()),()=>{a=!1}},[w,s,t,x,j]);let y=(0,g.useRef)(null),A=(0,g.useRef)(null),B=(0,g.useRef)(null),D=(0,g.useRef)(null),E=(0,g.useRef)(null),F=(0,g.useRef)(null),G=(0,g.useRef)(null),H=(0,g.useRef)(null),M=(0,g.useRef)(null),N=(0,g.useRef)(null);(0,h.f)(()=>{d&&M.current&&(M.current.visible=!1)},-1),(0,h.f)(()=>{let a=y.current,b=A.current;if(!a||!b)return;let c=p.S.origemCobre;if(a.visible=!c,N.current&&(N.current.visible=!c),c)return;a.position.set(an.x,an.y,0),a.scale.setScalar(an.escala),b.rotation.set(0,an.giroBase+an.giroAuto,an.inclinacao),j.liquido.color.copy(an.corLiquido),j.liquido.emissive.copy(an.corLiquido),j.liquidoBaixo.color.copy(an.corLiquido),j.vidroBaixo.userData.uniforms.uCorFundo.value.copy(an.corLiquido),j.jato.color.copy(an.corLiquido),j.jato.emissive.copy(an.corLiquido);let d=Math.max(.02,(J-I)*an.nivel);B.current&&(B.current.scale.y=d,B.current.position.y=I),D.current&&(D.current.position.y=I+d);let e=an.tampa;if(E.current){let a=an.retrato?.3:.46,b=an.retrato?.1:.16;E.current.position.set(e*b,at+e*a,-(.12*e)),E.current.rotation.set(.16*e,0,-(.3*e))}if(F.current&&(F.current.position.y=as-.03*an.aperto),G.current&&G.current.getWorldPosition(an.bico),H.current){let a=an.jato;H.current.visible=a>.02,H.current.scale.set(a,2.6,a),H.current.position.y=as+L.altura+1.3}});let O=d?(0,f.jsx)(z,{ref:a=>{N.current=a},samples:c?4:6,resolution:c?384:640,backside:!c,backsideResolution:320,backsideThickness:.35,thickness:.45,ior:1.5,chromaticAberration:.012,anisotropicBlur:.12,distortion:.06,distortionScale:.4,temporalDistortion:0,roughness:.02,clearcoat:1,clearcoatRoughness:.02,attenuationColor:"#e3f2ef",attenuationDistance:2.2,envMapIntensity:1.5,color:"#ffffff"}):(0,f.jsx)("primitive",{object:j.vidroBaixo,attach:"material"});return(0,f.jsxs)("group",{ref:y,children:[(0,f.jsxs)("group",{ref:A,children:[(0,f.jsx)("mesh",{geometry:e.vidro,renderOrder:3,children:O}),(0,f.jsx)(aw,{alvo:M},b),(0,f.jsx)("mesh",{ref:B,geometry:d?e.liquido:e.liquidoBaixa,material:d?j.liquido:j.liquidoBaixo,renderOrder:2}),(0,f.jsx)("mesh",{ref:D,geometry:d?e.menisco:e.meniscoBaixa,material:d?j.liquido:j.liquidoBaixo,renderOrder:2}),(0,f.jsx)("mesh",{geometry:e.tubo,material:j.tubo,position:[.06,(I+.03+ar)/2,-.03],scale:[1,ar-I-.03,1]}),(0,f.jsx)("mesh",{ref:M,geometry:e.rotulo,material:j.rotulo,renderOrder:4,position:[0,.64,C/2+.004]}),(0,f.jsxs)("group",{position:[0,ar+K.altura/2,0],children:[(0,f.jsx)("mesh",{geometry:e.colar,material:j.metal}),(0,f.jsx)("mesh",{geometry:e.friso,material:j.metal,rotation:[Math.PI/2,0,0],position:[0,-K.altura/2+.01,0]})]}),(0,f.jsxs)("group",{ref:F,position:[0,as,0],children:[(0,f.jsx)("mesh",{geometry:e.atuador,material:j.metal,position:[0,L.altura/2,0]}),(0,f.jsx)("mesh",{ref:G,geometry:e.bico,material:j.bico,position:[-(.72*L.raio),.62*L.altura,.7*L.raio],rotation:[0,-Math.PI/4,0]})]}),(0,f.jsx)("mesh",{ref:H,geometry:e.jato,material:j.jato,visible:!1}),(0,f.jsx)("group",{ref:E,position:[0,at,0],children:(0,f.jsx)("mesh",{geometry:e.seixo,material:j.pedra})})]}),a]})}function aw({alvo:a}){return(0,h.f)(()=>{a.current&&(a.current.visible=!0)}),null}function ax(){let a=(0,i.f)(a=>a.gl),{comuns:b,irmaos:c}=(0,g.useMemo)(()=>{let a=ad(128,128);ai(a);let b=ae(a),c={geo:{vidro:T(),liquido:W(au),menisco:X(au),seixo:Y(),colar:new l.o1(K.raio,1.04*K.raio,K.altura,32),atuador:new l.o1(L.raio,L.raio,L.altura,24),rotulo:new l.CQ(.66,.825)},metal:new l.aV({color:"#cdb68e",metalness:1,roughness:.32,envMapIntensity:1.3}),pedra:new l.aV({map:b,roughness:.86,envMapIntensity:.7}),pedraTex:b},d=o.f.map(a=>{let b=o.g[a],d=ap({alfaFrente:.04,alfaBorda:.86,tinta:"#0b2a33",borda:.05,potencia:2.4,reflexo:1.5,fundo:I,ombro:J-.02,alfaGrosso:.65});d.userData.uniforms.uCorFundo.value.set(b.liquido);let e=aq({opacidade:.9,absorcao:.5});e.color.set(b.liquido);let f=ad(384,480),g=ae(f),h=new l.aV({map:g,emissiveMap:g,emissive:new l.Es("#ffffff"),emissiveIntensity:.32,transparent:!0,depthWrite:!1,roughness:.45,polygonOffset:!0,polygonOffsetFactor:-2}),i=new l.C9,j=new l.C9;i.add(j),i.visible=!1;let k=c.geo,m=(a,b,c=0)=>{let d=new l.kE(a,b);return d.renderOrder=c,j.add(d),d};m(k.vidro,d,3);let n=Math.max(.02,(J-I)*b.nivel),p=m(k.liquido,e,2);return p.scale.y=n,p.position.y=I,m(k.menisco,e,2).position.y=I+n,m(k.rotulo,h,4).position.set(0,.64,C/2+.004),m(k.colar,c.metal).position.y=ar+K.altura/2,m(k.atuador,c.metal).position.y=as+L.altura/2,m(k.seixo,c.pedra).position.y=at,{grupo:i,corpo:j,vidro:d,liquido:e,rotulo:h,canvas:f,tex:g,cor:new l.Es(b.liquido)}});return{comuns:c,irmaos:d}},[]);return(0,g.useEffect)(()=>{let b=!0,d=()=>c.forEach((b,c)=>{let d=o.g[o.f[c]];ah(b.canvas,{marca:o.Y.nome,nome:d.nome,tipo:d.tipo,volume:d.volume,cor:d.rotulo,gravacao:"",estilo:"classica"}),b.tex.anisotropy=Math.min(4,a.capabilities.getMaxAnisotropy()),b.tex.needsUpdate=!0});return d(),ac().then(()=>b&&d()),()=>{b=!1}},[c,a]),(0,g.useEffect)(()=>()=>{Object.values(b.geo).forEach(a=>a.dispose()),b.metal.dispose(),b.pedra.dispose(),b.pedraTex.dispose(),c.forEach(a=>{a.vidro.dispose(),a.liquido.dispose(),a.rotulo.dispose(),a.tex.dispose()})},[b,c]),(0,h.f)(()=>{for(let a=0;a<c.length;a++){let b=c[a],d=an.irmaos[a];b.grupo.visible=d.visivel,d.visivel&&(b.grupo.position.set(d.x,d.y,0),b.grupo.scale.setScalar(d.escala),b.corpo.rotation.set(0,d.giro,0),b.liquido.color.copy(b.cor).multiplyScalar(d.brilho),b.rotulo.emissiveIntensity=.32*d.brilho)}}),(0,f.jsx)(f.Fragment,{children:c.map((a,b)=>(0,f.jsx)("primitive",{object:a.grupo},o.f[b]))})}let ay=new l.Es("#ffffff");function az(){let a=(0,g.useRef)(null),b=(0,g.useRef)(null),c=(0,g.useRef)(null),{geoCone:d,matCone:e,matPoca:i,alvo:j}=(0,g.useMemo)(()=>{let a=new l.o1(.12,1.05,1,40,1,!0);return a.translate(0,-.5,0),{geoCone:a,matCone:new l.Zg({uniforms:{uCor:{value:new l.Es("#ffffff")},uForca:{value:0}},vertexShader:`
      varying float vAltura;
      varying float vBorda;
      void main() {
        vAltura = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vBorda = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform vec3 uCor;
      uniform float uForca;
      varying float vAltura;
      varying float vBorda;
      void main() {
        // perfil quase plano: a l\xe2mpada fica fora da tela no celular e o feixe precisa aparecer at\xe9 o ch\xe3o
        float a = uForca * pow(vBorda, 1.3) * (0.2 + 0.26 * vAltura) * smoothstep(0.0, 0.06, vAltura);
        gl_FragColor = vec4(uCor * a, a);
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,side:l.Vs,blending:l.tq}),matPoca:new l.Zg({uniforms:{uCor:{value:new l.Es("#ffffff")},uForca:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform vec3 uCor;
      uniform float uForca;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = uForca * 0.55 * (1.0 - smoothstep(0.1, 1.0, d));
        gl_FragColor = vec4(uCor * a, a);
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:!1,blending:l.tq}),alvo:new l.t}},[]);return(0,g.useEffect)(()=>()=>{d.dispose(),e.dispose(),i.dispose()},[d,e,i]),(0,h.f)(()=>{let d=an.holofote,f=a.current,g=b.current,h=c.current,k=an.y+an.escala*(N+3.2);if(f&&(f.intensity=9*d,f.color.copy(an.luz).lerp(ay,.6),f.position.set(an.x,k,.6*an.escala),j.position.set(an.x,an.y+an.escala*N*.45,0),j.updateMatrixWorld()),g){g.visible=d>.01,g.position.set(an.x,k,0);let a=k-an.chao;g.scale.set(an.escala,a,an.escala),e.uniforms.uCor.value.copy(an.luz).lerp(ay,.5),e.uniforms.uForca.value=d}h&&(h.visible=d>.01,h.position.set(an.x,an.chao+.002,0),h.scale.setScalar(1.05*an.escala*2.4),i.uniforms.uCor.value.copy(an.luz).lerp(ay,.4),i.uniforms.uForca.value=d)}),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("spotLight",{ref:a,angle:.32,penumbra:.7,decay:0,distance:0,intensity:0,target:j}),(0,f.jsx)("primitive",{object:j}),(0,f.jsx)("mesh",{ref:b,geometry:d,material:e,renderOrder:6,visible:!1}),(0,f.jsx)("mesh",{ref:c,material:i,"rotation-x":-Math.PI/2,renderOrder:1,visible:!1,children:(0,f.jsx)("planeGeometry",{args:[1,1]})})]})}let aA=`
  uniform vec3 uCor;
  uniform float uOpac;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uCor, a * a * vAlfa * uOpac);
    #include <colorspace_fragment>
  }
`;function aB(a,b,c){return new l.Zg({uniforms:{uCor:{value:new l.Es(a)},uOpac:{value:c},uTempo:{value:0},uTam:{value:b},uPixel:{value:1},uAltura:{value:1}},vertexShader:`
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
    `,fragmentShader:aA,transparent:!0,depthWrite:!1,blending:l.tq})}function aC(a,b=1){let c=9301*b+49297,d=()=>(c=(9301*c+49297)%233280)/233280,e=new Float32Array(4*a);for(let a=0;a<e.length;a++)e[a]=d();return{arr:e,rnd:d}}let aD=[{y:1.95,r:.82,ang:-.95},{y:1.2,r:.98,ang:.95},{y:.6,r:1.02,ang:-.8}];function aE(){let{camera:a,size:b}=(0,i.f)(),c=(0,p.L)(a=>a.fragrancia),{raiz:d,porFrag:e,rec:j,raios:k}=(0,g.useMemo)(()=>{let a={geos:[],mats:[],texs:[],flutuantes:[],instancias:[]},b=new l.C9,c=o.f.map(c=>o.g[c].notas.map(c=>{let d=function(a,b){let c=new l.C9,{rnd:d}=aC(1,13*a.nome.length+a.forma.length),e=new l.t,f=a=>(b.geos.push(a),a),g=a=>(b.mats.push(a),a),h=(a,c,d,f,g)=>{let h=new l.YJ(a,c,d);b.instancias.push(h);for(let a=0;a<d;a++)e.position.set(0,0,0),e.rotation.set(0,0,0),e.scale.setScalar(1),e.quaternion.identity(),f(a,e),e.updateMatrix(),h.setMatrixAt(a,e.matrix),g&&h.setColorAt(a,g(a));return h.instanceMatrix.needsUpdate=!0,h},i=new l.Es(a.cor),j=a=>()=>i.clone().offsetHSL((d()-.5)*a*.1,0,(d()-.5)*a);function k(b,e,i,j){let k=g(new l.aV({color:a.cor,roughness:.55,side:l.Vs,emissive:a.cor,emissiveIntensity:.08})),m=g(new l.aV({color:j,roughness:.6})),n=new l.as,o=new l.as,p=new l.as,q=new l.cE(0,1,0),r=new l.cE(1,0,0),s=[new l.cE(0,.02,.02),new l.cE(.13,-.07,-.03),new l.cE(-.12,-.05,.04)],t=s.map(()=>new l.FS((d()-.2)*.9,3*d(),(d()-.5)*.9));c.add(h(f(function(a=.5,b=.35){let c=new l.CQ(1,1,6,8),d=c.attributes.position;for(let c=0;c<d.count;c++){let e=d.getX(c),f=d.getY(c)+.5,g=e*(Math.pow(Math.sin(Math.PI*Math.min(1,.92*f+.04)),.75)*a)*2,h=g*g*2.2*b+.28*f*f;d.setXYZ(c,g,f,h)}return c.computeVertexNormals(),c}(e,i)),k,s.length*b,(a,c)=>{let e=Math.floor(a/b);n.setFromEuler(t[e]),o.setFromAxisAngle(q,a%b/b*Math.PI*2+e),p.setFromAxisAngle(r,1.05+.2*d()),c.quaternion.copy(n).multiply(o).multiply(p),c.position.copy(s[e]),c.scale.setScalar(0===e?.12:.09)})),c.add(h(f(new l.Pg(1,1)),m,s.length,(a,b)=>{b.position.copy(s[a]),b.scale.setScalar(0===a?.022:.017)}))}return({citrico:()=>{let a=ad(256,256);!function(a){let b=a.getContext("2d");if(!b)return;let c=a.width,d=c/2;b.clearRect(0,0,c,c),b.fillStyle="#c9b43a",b.beginPath(),b.arc(d,d,d,0,2*Math.PI),b.fill(),b.fillStyle="#f3ecc8",b.beginPath(),b.arc(d,d,.9*d,0,2*Math.PI),b.fill();for(let a=0;a<11;a++){let c=a/11*Math.PI*2+.05,e=(a+1)/11*Math.PI*2-.05,f=b.createRadialGradient(d,d,.1*d,d,d,.82*d);f.addColorStop(0,"#fff6b8"),f.addColorStop(.6,"#e9d75a"),f.addColorStop(1,"#d8c23c"),b.fillStyle=f,b.beginPath(),b.moveTo(d+Math.cos((c+e)/2)*d*.1,d+Math.sin((c+e)/2)*d*.1),b.arc(d,d,.82*d,c,e),b.closePath(),b.fill()}b.fillStyle="rgba(255,255,240,0.55)";for(let a=0;a<160;a++){let c=2.39996*a%(2*Math.PI),e=d*(.2+.618*a%1*.58);b.beginPath(),b.ellipse(d+Math.cos(c)*e,d+Math.sin(c)*e,2.2,1.2,c,0,2*Math.PI),b.fill()}}(a);let d=ae(a);b.texs.push(d);let e=f(new l.o1(.13,.13,.026,40)),h=g(new l.aV({color:"#c8b23a",roughness:.55})),i=g(new l.aV({map:d,roughness:.3,emissive:"#5a4a00",emissiveIntensity:.25}));[[0,0,0,1.25,.2],[.11,-.09,.05,.6,-.5],[-.1,.08,-.05,1.9,.9]].forEach(([a,b,d,f,g])=>{let j=new l.kE(e,[h,i,i]);j.position.set(a,b,d),j.rotation.set(f,0,g),c.add(j)})},cristais:()=>{let a=g(new l.Ox({color:"#f5f8f9",roughness:.12,clearcoat:1,emissive:"#9fb6c0",emissiveIntensity:.12}));c.add(h(f(new l.kG(1,1,1)),a,30,(a,b)=>{let c=.15*Math.cbrt(d()),e=d()*Math.PI*2,f=Math.acos(2*d()-1);b.position.set(c*Math.sin(f)*Math.cos(e),c*Math.cos(f)*.8,c*Math.sin(f)*Math.sin(e)),b.rotation.set(3*d(),3*d(),3*d()),b.scale.setScalar(.022+.03*d())}))},graos:()=>{let a=g(new l.aV({roughness:.42}));c.add(h(f(new l.Pg(1,2)),a,18,(a,b)=>{let c=.13*Math.cbrt(d()),e=d()*Math.PI*2,f=Math.acos(2*d()-1);b.position.set(c*Math.sin(f)*Math.cos(e),c*Math.cos(f),c*Math.sin(f)*Math.sin(e)),b.scale.setScalar(.022+.01*d())},j(.18)))},flor:()=>k(5,.5,.35,"#f2b84b"),estrela:()=>k(6,.28,.18,"#e6df98"),alga:()=>{let b=g(new l.aV({color:a.cor,roughness:.38,side:l.Vs,emissive:"#1d2a10",emissiveIntensity:.3}));c.add(h(f(function(){let a=new l.CQ(.07,.8,1,36),b=a.attributes.position;for(let a=0;a<b.count;a++){let c=b.getX(a),d=b.getY(a),e=.6+.6*Math.sin(3.2*(d+.4));b.setXYZ(a,c*e+.05*Math.sin(11*d),d,.05*Math.cos(7*d)+c*Math.sin(9*d)*.6)}return a.computeVertexNormals(),a}()),b,3,(a,b)=>{b.position.set((a-1)*.07,0,(d()-.5)*.06),b.rotation.set(0,1.1*a,(a-1)*.35),b.scale.setScalar(.62)}))},gotas:()=>{let b=g(new l.Ox({color:a.cor,roughness:.1,clearcoat:1,emissive:"#7a3606",emissiveIntensity:.55,sheen:.4}));c.add(h(f(function(){let a=[];for(let b=0;b<=18;b++){let c=b/18,d=Math.sin(Math.PI*Math.pow(c,.62))*Math.pow(1-c,.35)*.55;a.push(new l.wq(Math.max(d,1e-4),1.25*c-.45))}let b=new l.rj(a,20);return b.computeVertexNormals(),b}()),b,7,(a,b)=>{b.position.set((d()-.5)*.24,(d()-.5)*.2,(d()-.5)*.14),b.rotation.set((d()-.5)*.8,3*d(),(d()-.5)*.8),b.scale.setScalar(.055+.04*d())}))},lascas:()=>{let a=g(new l.aV({roughness:.78}));c.add(h(f(function(){let a=new l.kG(.16,.008,.05,10,1,1),b=a.attributes.position;for(let a=0;a<b.count;a++){let c=b.getX(a);b.setY(a,b.getY(a)+c*c*6)}return a.computeVertexNormals(),a}()),a,12,(a,b)=>{b.position.set((d()-.5)*.26,(d()-.5)*.22,(d()-.5)*.16),b.rotation.set(3*d(),3*d(),3*d()),b.scale.setScalar(.8+.6*d())},j(.14)))},po:()=>{let{arr:e,rnd:i}=aC(70,11),j=new Float32Array(210);for(let a=0;a<70;a++)j[3*a]=(i()-.5)*.3,j[3*a+1]=(i()-.5)*.12,j[3*a+2]=(i()-.5)*.3;let k=f(new l.ld);k.setAttribute("position",new l.f5(j,3)),k.setAttribute("aSemente",new l.f5(e,4));let m=g(aB(a.cor,30,.9));m.uniforms.uAltura.value=.3;let n=new l.sy(k,m);n.frustumCulled=!1,b.flutuantes.push(m),c.add(n);let o=g(new l.aV({color:"#f6eef0",roughness:.9,emissive:"#f6eef0",emissiveIntensity:.15}));c.add(h(f(new l.Pg(1,1)),o,9,(a,b)=>{b.position.set((d()-.5)*.2,(d()-.5)*.1,(d()-.5)*.2),b.scale.setScalar(.012+.012*d())}))}})[a.forma](),c}(c,a);return d.visible=!1,b.add(d),d})),d=new l.L0,e=c.map(a=>a.map(a=>new l.VQ().setFromObject(a).getBoundingSphere(d).radius));return{raiz:b,porFrag:c,rec:a,raios:e}},[]);(0,g.useEffect)(()=>()=>{j.geos.forEach(a=>a.dispose()),j.mats.forEach(a=>a.dispose()),j.texs.forEach(a=>a.dispose()),j.instancias.forEach(a=>a.dispose())},[j]);let m=(0,g.useRef)(new l.cE),n=j.flutuantes,q=Math.max(0,o.f.indexOf(c));return(0,h.f)(c=>{let f=an.notas;d.visible=f>.005,p.S.etiquetas[2]=p.S.etiquetas[5]=p.S.etiquetas[8]=0;for(let a=0;a<e.length;a++)if(a!==q)for(let b of e[a])b.visible=!1;if(!d.visible)return;let g=an.t;for(let a=0;a<n.length;a++)n[a].uniforms.uTempo.value=g;let h=e[q];for(let d=0;d<h.length;d++){let e=h[d],i=aD[d],j=an.subida[d],l=an.destaque[d],n=i.ang+.32*Math.sin(.28*g+2.1*d),o=(1-j)*1.6;e.position.set(Math.sin(n)*i.r,i.y-o,Math.cos(n)*i.r+.2*l);let r=f*j*(.62+.6*l);e.scale.setScalar(Math.max(r,1e-4)),e.visible=r>.01,e.rotation.set((1-j)*2.2+.15*Math.sin(.5*g+d),.35*g+2*d,.12*Math.cos(.4*g+d));let s=m.current;e.getWorldPosition(s),s.project(a);let t=Math.cos(n);p.S.etiquetas[3*d]=(.5*s.x+.5)*b.width;let u=k[q][d]*r*an.escala*b.height/c.viewport.height;p.S.etiquetas[3*d+1]=(-(.5*s.y)+.5)*b.height-.85*u,p.S.etiquetas[3*d+2]=f*j*Math.min(1,Math.max(0,(t+.35)*2))}}),(0,f.jsx)("primitive",{object:d})}function aF(){let a=(0,g.useMemo)(()=>{let a=function(){let{bandeja:a,tampa:b,parede:c,fita:d}=Z,e=$(a.l,a.p,a.a,c,!0),f=$(b.l,b.p,b.a,c,!1),g=[],h=(a,b,c,d,e,f)=>{let h=new l.kG(a,b,c);h.translate(d,e,f),g.push(h)};h(d,b.a+.012,.006,0,b.a/2,b.p/2+.006),h(d,b.a+.012,.006,0,b.a/2,-b.p/2-.006),h(d,.006,b.p+.012,0,b.a+.006,0),h(d,.006,b.p+.012,0,-.006,0);let i=.3*b.a;h(b.l+.012,d,.006,0,i,b.p/2+.006),h(b.l+.012,d,.006,0,i,-b.p/2-.006),h(.006,d,b.p+.012,b.l/2+.006,i,0),h(.006,d,b.p+.012,-b.l/2-.006,i,0);let j=(0,A.M)(g);return g.forEach(a=>a.dispose()),{bandeja:e,tampa:f,fita:j}}(),b=new l.fa(.085,.02,8,28),c=new l.CQ(.84,.21);return{...a,laco:b,etiqueta:c}},[]),b=(0,g.useMemo)(()=>{let a=ad(512,128),b=ae(a);return{papel:new l.aV({color:"#d9c7a6",roughness:.88}),fita:new l.aV({color:"#8c6a3f",roughness:.35,metalness:.15}),etiqueta:new l.aV({map:b,transparent:!0,depthWrite:!1,roughness:.5}),canvas:a,tex:b}},[]);(0,g.useEffect)(()=>()=>{Object.values(a).forEach(a=>a.dispose()),b.papel.dispose(),b.fita.dispose(),b.etiqueta.dispose(),b.tex.dispose()},[a,b]);let c=(0,g.useRef)(null),d=(0,g.useRef)(null),e=(0,g.useRef)(""),i=(0,g.useRef)(!1);(0,g.useEffect)(()=>{ac().then(()=>{i.current=!0,e.current=""})},[]),(0,h.f)(()=>{let a=c.current,f=d.current;if(!a||!f||(a.visible=an.caixa>.01,!a.visible))return;if(e.current!==an.caixaId){let a=o.u.caixas.find(a=>a.id===an.caixaId)??o.u.caixas.find(a=>a.id===o.u.caixaPadrao);b.papel.color.set(a.cor),b.fita.color.set(a.fita),function(a,b,c,d){let e=a.getContext("2d");if(!e)return;e.clearRect(0,0,a.width,a.height),e.fillStyle=d,e.fillRect(0,0,a.width,a.height),e.strokeStyle=c,e.lineWidth=3,e.strokeRect(10,10,a.width-20,a.height-20),e.fillStyle=c,e.textAlign="center",e.textBaseline="middle";let f=a=>`400 ${a}px ${_}`,g=ag(e,f,b.toUpperCase(),70,.86*a.width,10);e.font=f(g),af(e,b.toUpperCase(),a.width/2,a.height/2,.14*g)}(b.canvas,o.Y.nome,a.fita,a.cor),b.tex.needsUpdate=!0,e.current=an.caixaId}let g=an.caixa;a.scale.setScalar(.6+.4*g),a.position.y=-.03-(1-g)*.6;let h=an.caixaAberta,i=h<.5?(0,n.l)(0,.5,h):1-(0,n.l)(.5,1,h);f.position.set(0,2.05*i+.02*(h>.5),-1.05*(0,n.l)(.3,1,h)),f.rotation.x=-.08*(0,n.l)(.6,1,h),a.rotation.y=an.giroBase+an.giroAuto});let j=Z.tampa.a;return(0,f.jsxs)("group",{ref:c,visible:!1,children:[(0,f.jsx)("mesh",{geometry:a.bandeja,material:b.papel}),(0,f.jsxs)("group",{ref:d,children:[(0,f.jsx)("mesh",{geometry:a.tampa,material:b.papel}),(0,f.jsx)("mesh",{geometry:a.fita,material:b.fita}),(0,f.jsx)("mesh",{geometry:a.laco,material:b.fita,position:[-.08,j+.03,0],rotation:[Math.PI/2,.5,.4]}),(0,f.jsx)("mesh",{geometry:a.laco,material:b.fita,position:[.08,j+.03,0],rotation:[Math.PI/2,-.5,-.4]}),(0,f.jsx)("mesh",{geometry:a.etiqueta,material:b.etiqueta,position:[0,.62*j,Z.tampa.p/2+.018]})]})]})}let aG=`
  varying vec3 vMundo;
  varying float vChao;
  void main() {
    vec4 m = modelMatrix * vec4(position, 1.0);
    vMundo = m.xyz;
    vChao = smoothstep(0.35, 0.9, normal.y);
    gl_Position = projectionMatrix * viewMatrix * m;
  }
`,aH=`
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
`;function aI(){let a=(0,g.useMemo)(()=>(function(a=-3.2,b=1.6,c=14,d=9,e=30){let f=[];f.push({z:c,y:0}),f.push({z:a+b,y:0});for(let c=1;c<16;c++){let d=c/16*(Math.PI/2);f.push({z:a+b-Math.sin(d)*b,y:b-Math.cos(d)*b})}f.push({z:a,y:b}),f.push({z:a,y:d});let g=[],h=[],i=e/2;f.forEach(a=>{g.push(-i,a.y,a.z,i,a.y,a.z)});for(let a=0;a<f.length-1;a++){let b=2*a;R(h,g,b,b+1,b+3,0,1,1),R(h,g,b,b+3,b+2,0,1,1)}let j=new l.ld;return j.setAttribute("position",new l.ki(g,3)),j.setIndex(h),j.computeVertexNormals(),j})(-3.2),[]),b=(0,g.useMemo)(()=>new l.Zg({vertexShader:aG,fragmentShader:aH,uniforms:{uAlto:{value:new l.Es},uBaixo:{value:new l.Es},uChao:{value:new l.Es},uLuz:{value:new l.Es},uLiquido:{value:new l.Es},uCentro:{value:new l.cE},uChaoY:{value:-1},uEscala:{value:1},uSombra:{value:1},uCaustica:{value:1},uTempo:{value:0},uFaixaX:{value:.6}}}),[]),c=(0,g.useRef)(null),d=(0,g.useMemo)(()=>{let a=ad(1024,256),b=ae(a,!1),c=new l.p$({map:b,transparent:!0,depthWrite:!1,opacity:0,color:new l.Es("#ffffff")});return{canvas:a,textura:b,material:c,atual:"",alvo:""}},[]),e=(0,g.useRef)(null);return(0,g.useEffect)(()=>{let c=!0;return ac().then(()=>{c&&(d.atual="")}),()=>{c=!1,a.dispose(),b.dispose(),d.textura.dispose(),d.material.dispose()}},[a,b,d]),(0,h.f)((a,f)=>{let g=b.uniforms;g.uAlto.value.copy(an.alto),g.uBaixo.value.copy(an.baixo),g.uChao.value.copy(an.chaoCor),g.uLuz.value.copy(an.luz),g.uLiquido.value.copy(an.corLiquido),g.uCentro.value.set(an.x,an.chao,0),g.uChaoY.value=an.chao,g.uEscala.value=an.escala;let h=Math.exp(-(1.6*(Math.max(0,an.y-an.chao)/Math.max(an.escala,.001))));g.uSombra.value=(0,n.w)(g.uSombra.value,h,4,f),g.uCaustica.value=(0,n.w)(g.uCaustica.value,h*(1-an.caixa*(1-an.caixaAberta)),4,f),g.uTempo.value=an.t,g.uFaixaX.value=an.x+(an.retrato?.25:.55)*an.escala,c.current&&(c.current.position.y=an.chao);let i=e.current;if(i){let b=a.viewport.width;d.alvo!==an.palavra&&(d.alvo=an.palavra);let c=d.material,e=d.atual!==d.alvo;c.opacity=(0,n.w)(c.opacity,e?0:an.retrato?.1:.11,e?9:2.5,f),e&&c.opacity<.01&&(!function(a,b){let c=a.getContext("2d");if(!c)return;c.clearRect(0,0,a.width,a.height),c.fillStyle="#ffffff",c.textAlign="center",c.textBaseline="middle";let d=a=>`400 ${a}px ${_}`,e=ag(c,d,b,.86*a.height,.96*a.width,.08*a.height);c.font=d(e),af(c,b,a.width/2,.54*a.height,.08*e)}(d.canvas,d.alvo),d.textura.needsUpdate=!0,d.atual=d.alvo),c.color.copy(an.luz);let g=a.camera.position,h=(-1.5-g.z)/(0-g.z),j=an.y+an.escala*N*(an.retrato?.42:.5),k=an.retrato?0:an.x,l=(an.retrato?1.3*b:.6*b)*h;i.scale.set(l,l/4,1),i.position.set(g.x+(k-g.x)*h,g.y+(j-g.y)*h,-1.5)}}),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("mesh",{ref:c,geometry:a,material:b,renderOrder:-2}),(0,f.jsx)("mesh",{ref:e,material:d.material,renderOrder:-1,children:(0,f.jsx)("planeGeometry",{args:[1,1]})})]})}function aJ(){let{qualidade:a,isMobile:b,reducedMotion:c}=(0,m.A)(),d="baixa"===a?260:b?700:1200,{geo:e,mat:i}=(0,g.useMemo)(()=>{let a=new l.ld;return a.setAttribute("position",new l.f5(new Float32Array(3*d),3)),a.setAttribute("aSemente",new l.f5(aC(d,7).arr,4)),{geo:a,mat:new l.Zg({uniforms:{uCor:{value:new l.Es("#ffffff")},uOpac:{value:.5},uIdade:{value:100},uIdadePos:{value:100},uOrigem:{value:new l.cE},uDir:{value:new l.cE(-.85,.32,.4).normalize()},uEscala:{value:1},uTam:{value:60},uPixel:{value:1},uAlcance:{value:1},uLeque:{value:1}},vertexShader:`
      attribute vec4 aSemente;
      uniform float uAlcance;
      uniform float uLeque;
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
        float alcance = (1.0 - exp(-max(idadeP, 0.0) * 3.0)) / 3.0 * (0.7 + aSemente.w * 1.3) * uAlcance;
        vec3 p = uOrigem + (uDir * alcance + r * (0.02 + max(idadeP, 0.0) * 0.26) * (0.3 + aSemente.y) * uLeque) * uEscala;
        p.y += max(idadeP, 0.0) * max(idadeP, 0.0) * 0.06 * uEscala;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // perto da c\xe2mera o ponto cresce muito: teto de tamanho (custo de preenchimento) e some antes da lente
        gl_PointSize = min(uTam * uPixel * (0.2 + k * 1.5) * uEscala / -mv.z, 150.0 * uPixel) * vivo;
        vAlfa = vivo * pow(1.0 - k, 1.5) * smoothstep(0.0, 0.06, idade) * smoothstep(0.5, 2.2, -mv.z);
      }
    `,fragmentShader:aA,transparent:!0,depthWrite:!1,blending:l.tq})}},[d]);return(0,g.useEffect)(()=>()=>(e.dispose(),i.dispose()),[e,i]),(0,h.f)(d=>{let e=i.uniforms,f=an.idadeBorrifo-.18;e.uIdade.value=f,e.uIdadePos.value=c?.7:f,e.uOrigem.value.copy(an.bico),e.uEscala.value=an.escala,e.uPixel.value=d.viewport.dpr,e.uTam.value=d.size.height/900*(b?190:160),an.naTela?(e.uDir.value.copy(d.camera.position).sub(an.bico).normalize(),e.uAlcance.value=12,e.uLeque.value=2.4):(e.uDir.value.set(-.85,an.retrato?.5:.3,.45).normalize(),e.uAlcance.value=1,e.uLeque.value=1),e.uCor.value.copy(an.luz).lerp(an.corLiquido,.15),e.uOpac.value="baixa"===a?an.naTela?.36:.45:an.naTela?.38:.26}),(0,f.jsx)("points",{geometry:e,material:i,frustumCulled:!1,renderOrder:5})}function aK(){let{isMobile:a}=(0,m.A)(),b=a?40:80,{geo:c,mat:d}=(0,g.useMemo)(()=>{let{arr:a,rnd:c}=aC(b,3),d=new Float32Array(3*b);for(let a=0;a<b;a++)d[3*a]=(c()-.5)*7,d[3*a+1]=0,d[3*a+2]=(c()-.5)*4-.5;let e=new l.ld;e.setAttribute("position",new l.f5(d,3)),e.setAttribute("aSemente",new l.f5(a,4));let f=aB("#ffffff",14,.4);return f.uniforms.uAltura.value=4,{geo:e,mat:f}},[b]);return(0,g.useEffect)(()=>()=>(c.dispose(),d.dispose()),[c,d]),(0,h.f)(a=>{d.uniforms.uTempo.value=an.t,d.uniforms.uPixel.value=a.viewport.dpr,d.uniforms.uCor.value.copy(an.luz)}),(0,f.jsx)("points",{geometry:c,material:d,frustumCulled:!1,position:[0,.2,0]})}let aL=new Map,aM=a=>{let b=aL.get(a);return b||(b=new l.Es(a),aL.set(a,b)),b};function aN(a,b,c){let d=aM(b);a.r+=d.r*c,a.g+=d.g*c,a.b+=d.b*c}let aO=[3.2,3.2,4.5,1];function aP(){let a=(0,i.f)(a=>a.scene);return(0,g.useEffect)(()=>{let b=a.onBeforeRender;return a.onBeforeRender=(a,b,c,d)=>{d&&!a.autoClear&&a.clear()},()=>{a.onBeforeRender=b}},[a]),null}function aQ(){let{reducedMotion:a}=(0,m.A)(),b=(0,g.useRef)(!0),c=(0,g.useRef)(0),d=(0,g.useRef)(null),e=(0,g.useMemo)(()=>({alto:new l.Es,baixo:new l.Es,chao:new l.Es,luz:new l.Es,liq:new l.Es,v:new l.cE}),[]);return(0,h.f)((f,g)=>{let h=Math.min(g,.05),i=(0,p.j)(),j=!a&&!i.pausado;an.movimento=j,j&&(an.t+=h);let k=b.current||a,l=(a,b,c)=>k?b:(0,n.w)(a,b,c,h),m=(0,p.B)(),{width:s,height:t}=f.viewport;an.retrato=f.size.width<760||f.size.width/f.size.height<.9;let u=an.retrato?aj:ak,v=an.retrato?al:am,w=Math.max(0,Math.min(r.W-1,p.S.ativo)),x=u[w],y=(0,o.O)(i.capa),z=o.g[(0,q._)(w,i.capa,i.fragrancia)],A=w===r.u.linha,B=A&&i.aberto,C=o.f.length,D=Math.max(0,o.f.indexOf(i.fragrancia)),E=C>1?Math.min(v.espaco,(an.retrato?.92:.5)/(C-1)):0,F=a=>v.x+(a-(C-1)/2)*E,G=x.x,H=x.y,I=x.h;if(A&&!B&&(G=F(D),H=v.y,I=v.h),d.current&&d.current!==i.fragrancia&&!k){let a=an.irmaos[o.f.indexOf(d.current)],b=an.irmaos[D];if(a&&b&&b.visivel){let{x:c,y:d,escala:e}=b;a.x=an.x,a.y=an.y,a.escala=an.escala,a.visivel=!0,an.x=c,an.y=d,an.escala=e}}d.current=i.fragrancia,an.chao=u[0].y*t-u[0].h*t/2;let J=an.caixa*(1-an.caixaAberta),K=I*(1-(an.retrato?.3:.36)*J),L=H*t-(an.retrato?.03:.07)*J*t;w!==r.u.capa&&!A&&j&&(L+=.01*Math.sin(.9*an.t)*t),an.x=l(an.x,G*s,3),an.y=l(an.y,L-K*t/2,3),an.escala=l(an.escala,K*t/N,3);let M=m-p.S.borrifoT;an.idadeBorrifo=M,an.naTela=p.S.borrifoNaTela;let O=M<0?0:M<.2?M/.2:M<1.6?1:(0,n.Y)(1-(M-1.6)/.5);w===r.u.casa&&1===p.S.passoCasa&&(O=1),an.tampa=l(an.tampa,O,7),an.aperto=M>.12&&M<.42?Math.sin((M-.12)/.3*Math.PI):0,an.inclinacao=l(an.inclinacao,-.05*an.aperto,8);let P=p.S.borrifoNaTela&&M>-.1&&M<1.8?.3:0;an.giroBase=l(an.giroBase,x.giro+P+(.3-x.giro)*J,2.5);let Q=w===r.u.gravacao;if(!p.S.arrastando&&(p.S.giro+=p.S.giroVel*h,p.S.giroVel*=Math.exp(-2.8*h),.01>Math.abs(p.S.giroVel)&&(p.S.giroVel=0),Q&&.4>Math.abs(p.S.giroVel))){let a=Math.round(p.S.giro/(2*Math.PI))*Math.PI*2;p.S.giro=l(p.S.giro,a,3)}let R=j&&!Q?.24*Math.sin(.32*an.t)+.08:0;c.current=l(c.current,R,2),an.giroAuto=p.S.giro+c.current;for(let a=0;a<an.irmaos.length;a++){let b=an.irmaos[a];if(a>=C||a===D){b.visivel=!1;continue}let c=Math.sign(a-D),d=Math.abs(a-D)-1,e=B?v.hLado:v.h,f=A?B?v.x+c*(v.lado+d*v.passoLado):F(a):F(a)+.9*c,g=e*t/N,h=(v.y-v.h/2)*t;!b.visivel&&A&&(b.x=(F(a)+.9*c)*s,b.y=h,b.escala=g,b.visivel=!0),b.x=l(b.x,f*s,3),b.y=l(b.y,h,3),b.escala=l(b.escala,g,3),b.giro=-.35+(j?.12*Math.sin(.3*an.t+1.7*a):0),b.brilho=l(b.brilho,B?.4:1,3),!A&&Math.abs(b.x-f*s)<.02*s&&(b.visivel=!1)}e.liq.copy(aM(z.liquido));let S=z.nivel;if(w===r.u.quiz&&p.S.misturaAtiva){e.liq.setRGB(0,0,0);for(let a=0;a<C;a++)aN(e.liq,o.g[o.f[a]].liquido,p.S.mistura[a]??0);S=.78}let T=0;if(w===r.u.casa){let b=p.S.passoCasa,c=a?1:(0,n.Y)((m-p.S.casaT)/(aO[b]??3));if(0===b&&(S=z.nivel+(.1-z.nivel)*(a?0:(0,n.l)(.35,1,c))),1===b&&(S=.1+(z.nivel-.1)*(0,n.l)(.15,.85,c),T=+(!a&&c>.08&&c<.86)),2===b&&!a){let a=c*(C-.001),b=Math.floor(a),d=(0,n.l)(.6,1,a-b);e.liq.copy(aM(o.g[o.f[b]].liquido)).lerp(aM(o.g[o.f[Math.min(C-1,b+1)]].liquido),d)}}an.corLiquido.lerp(e.liq,k?1:1-Math.exp(-4*h)),an.nivel=w===r.u.casa?k?S:(0,n.w)(an.nivel,S,9,h):l(an.nivel,S,3),an.jato=(0,n.w)(an.jato,T,8,h);let U=z.paleta,V=z.palavra;w===r.u.capa&&(U=y.paleta,V=y.palavra),e.alto.copy(aM(U.alto)),e.baixo.copy(aM(U.baixo)),e.chao.copy(aM(U.chao)),e.luz.copy(aM(U.luz));let W=U.intensidade;if(w===r.u.quiz&&p.S.misturaAtiva){e.alto.setRGB(0,0,0),e.baixo.setRGB(0,0,0),e.chao.setRGB(0,0,0),e.luz.setRGB(0,0,0),W=0;let a=0;for(let b=0;b<C;b++){let c=o.g[o.f[b]].paleta,d=p.S.mistura[b]??0;d>(p.S.mistura[a]??0)&&(a=b),aN(e.alto,c.alto,d),aN(e.baixo,c.baixo,d),aN(e.chao,c.chao,d),aN(e.luz,c.luz,d),W+=c.intensidade*d}V=o.g[o.f[a]].palavra}an.holofote=l(an.holofote,+!!B,3),W*=1-.45*an.holofote;let X=k?1:1-Math.exp(-2.4*h);an.alto.lerp(e.alto,X),an.baixo.lerp(e.baixo,X),an.chaoCor.lerp(e.chao,X),an.luz.lerp(e.luz,X),an.intensidade=k?W:(0,n.w)(an.intensidade,W,2.4,h),an.palavra=V,an.notas=l(an.notas,+!!B,4);for(let b=0;b<3;b++){let c=B?a?1:(0,n.l)(0,.55,m-p.S.abertoT-.15-.16*b):0;an.subida[b]=k?c:(0,n.w)(an.subida[b],c,7,h);let d=i.nota<0?.5:i.nota===b?1:.2;an.destaque[b]=l(an.destaque[b],d,6)}let Y=w===r.u.capa&&!!y.caixa,Z="nenhuma"!==i.presente&&(w===r.u.gravacao||w===r.u.chamada);an.caixa=l(an.caixa,Y||Z?1:0,5),Z?an.caixaId=i.presente:Y&&y.caixa&&(an.caixaId=y.caixa);let $=Y&&!Z?1:+!!i.caixaAberta;an.caixaAberta=l(an.caixaAberta,$,2.6);let _=f.camera,aa=j&&!an.retrato?.22*p.S.ponteiro.x:0,ab=j&&!an.retrato?-(.1*p.S.ponteiro.y):0;_.position.x=l(_.position.x,aa,2),_.position.y=l(_.position.y,1+ab,2),_.lookAt(0,.08,0);let ac=(a,b,c,d)=>{e.v.set(a,b+c*N/2,0).project(_),p.S.prateleira[d]=(.5*e.v.x+.5)*f.size.width,p.S.prateleira[d+1]=(-(.5*e.v.y)+.5)*f.size.height,p.S.prateleira[d+2]=c*N/t*f.size.height*.55};ac(an.x,an.y,an.escala,3*D),p.S.tela.x=p.S.prateleira[3*D],p.S.tela.y=p.S.prateleira[3*D+1],p.S.tela.raio=p.S.prateleira[3*D+2],p.S.tela.ok=w!==r.u.origem;for(let a=0;a<C;a++){if(a===D)continue;let b=an.irmaos[a];A&&b.visivel?ac(b.x,b.y,b.escala,3*a):p.S.prateleira[3*a+2]=0}b.current&&(b.current=!1,(0,p.P)({cenaPronta:!0}))}),null}function aR(){let a=(0,g.useRef)(null);return(0,h.f)(()=>{a.current&&(a.current.color.copy(an.luz),a.current.intensity=an.intensidade)}),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("ambientLight",{intensity:.28}),(0,f.jsx)("directionalLight",{ref:a,position:[-3.5,4,3],intensity:2.2}),(0,f.jsx)("directionalLight",{position:[3.5,2.5,-3],intensity:1.4,color:"#ffffff"})]})}function aS(){let{qualidade:a}=(0,m.A)();return(0,f.jsxs)(j.f,{resolution:"alta"===a?256:128,frames:1,children:[(0,f.jsx)(k.f,{form:"rect",intensity:2.6,position:[-4,1.5,.6],"rotation-y":Math.PI/2,scale:[.8,7,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:2.2,position:[4,1,1],"rotation-y":-Math.PI/2,scale:[.8,7,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:1.6,position:[0,5,0],"rotation-x":Math.PI/2,scale:[7,2,1]}),(0,f.jsx)(k.f,{form:"rect",intensity:.8,position:[0,.5,-6],scale:[10,2,1],color:"#e8dcc6"})]})}a.s(["default",0,function(){let{qualidade:a,reducedMotion:b}=(0,m.A)(),c=(0,p.L)(a=>a.pausado);return(0,g.useEffect)(()=>{an.t=0},[]),(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)(aP,{}),(0,f.jsx)(aQ,{}),(0,f.jsx)(aR,{}),(0,f.jsx)(aS,{}),(0,f.jsx)(aI,{}),(0,f.jsxs)(av,{children:[(0,f.jsx)(aE,{}),(0,f.jsx)(aF,{})]}),(0,f.jsx)(ax,{}),(0,f.jsx)(az,{}),(0,f.jsx)(aJ,{}),"alta"===a&&!b&&!c&&(0,f.jsx)(aK,{})]})}],74652)}]);