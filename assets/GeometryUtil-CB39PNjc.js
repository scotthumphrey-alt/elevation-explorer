const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./FocusArea.glsl-CLQd5Z_v.js","./signal-BlyNwUjv.js","./string-BMjYH0yQ.js","./arrayUtils-B0XE_S9U.js","./compilerUtils-v_b8Y8TS.js","./typedArrayUtil-CCxBF8Zf.js","./tracking-L3UIMOsh.js","./Error-gBPLq0sO.js","./handleUtils-Vk04vr1l.js","./SimpleObservable-uiCa_n8E.js","./VertexColor.glsl-d8-39bjc.js","./mathUtils-DR0Fu_aL.js","./tslib.es6-qUHyP9zl.js","./decorators-Dwtru0wy.js","./ObjectPool-Emewr_PU.js","./MapUtils-deRJXRqb.js","./iteratorUtils-DBcVBxFg.js","./promiseUtils-Cu36ldzT.js","./scheduling-D80ZhYyC.js","./nextTick-e2wXLyPh.js","./PooledArray-CTqJLNLZ.js","./time-DFRR6PQm.js","./jsonMap-YPqQJJkw.js","./guards-1OFa44Mn.js","./vec2-BA-LEgcg.js","./common-P5YjxI0E.js","./mat3-AUeZxTOE.js","./mat3f64-0nIg8LsN.js","./screenUtils-Bori1ITF.js","./Polygon-CrTkPbmn.js","./Extent-B8gJL5x8.js","./Point-C4K3I04R.js","./JSONSupport-Dw04PK09.js","./SpatialReference-pE7FR1_O.js","./units-BZdeQuQV.js","./Ellipsoid-Co4rBm1M.js","./spatialReferenceUtils-DcWP1F3k.js","./pe-CEg__fHv.js","./assets-BRFTZLVV.js","./request-AJv9bJdW.js","./centroid-DeYgFA4E.js","./coordsUtils-CAt0z213.js","./curveUtils-Cl8O0kR9.js","./zmUtils-CQ_lKICF.js","./boundsUtils-BL7CF83C.js","./aaBoundingRect-N_XPpOC2.js","./curveExtent-BA1Va9mJ.js","./ellipticArc7Utils-CAbHgXmH.js","./vec3f64-CbPwldcz.js","./vec3-mgEpaRyZ.js","./mat4f64-E_FXCKxO.js","./aaBoundingBox-C12v4UkL.js","./DoubleArray-3j18yY5S.js","./mat4-CmtBNVDy.js","./lengthUtils-D8LRY6xU.js","./vec4-Xgyc9IxX.js","./vec4f64-BVLRhYcJ.js","./Texture-C13qOrzk.js","./enums-DkCFWTlr.js","./vec2f64-C5Ma3aci.js","./Indices-CLqnxyCN.js","./vectorStacks-BrpRk3Kn.js","./quatf64-k5wgVIIU.js","./ray-BoVkESg_.js","./lineSegment-BKC_hj3F.js","./getEmissions.glsl-BAAu6YCo.js","./NoParameters-ZDc3QXO4.js","./Texture2DPassUniform-DmlRZeJi.js","./colorUtils-DAQ0jxKw.js","./sphere-dNAX5V9F.js","./plane-DxF7WFg4.js","./mathUtils-DNa5017A.js","./InterleavedLayout-DCoaJu4J.js","./BufferView-DLXj3zbm.js","./types-Ct5BpG05.js","./VertexElementDescriptor-DVcI4qMB.js","./VertexAttributeLocations-DIdXoBZ2.js","./AlphaCutoff-ByDux2T7.js","./RenderingContext-BZyMirnn.js","./ProgramCache-CHGufcbN.js","./VertexArrayObject-Db5CllGb.js","./VertexBuffer-BwW8a5vl.js","./DebugRendererInfo-IzJAyK7D.js","./doublePrecisionUtils-4MqOECUj.js","./HUDMaterial.glsl-l2tV0oOl.js"])))=>i.map(i=>d[i]);
import{n as e}from"./compilerUtils-v_b8Y8TS.js";import{r as t}from"./arrayUtils-B0XE_S9U.js";import{d as n,g as r}from"./mathUtils-DR0Fu_aL.js";import"./string-BMjYH0yQ.js";import"./typedArrayUtil-CCxBF8Zf.js";import{r as i}from"./tslib.es6-qUHyP9zl.js";import{A as a,X as o,n as s,o as c,t as l}from"./decorators-Dwtru0wy.js";import{N as u}from"./promiseUtils-Cu36ldzT.js";import{n as d}from"./JSONSupport-Dw04PK09.js";import{a as f}from"./request-AJv9bJdW.js";import{t as p}from"./Evented-CMDHkI7U.js";import{U as m}from"./units-BZdeQuQV.js";import{o as h}from"./Point-C4K3I04R.js";import{r as g}from"./reactiveUtils-CF7LQyhS.js";import{T as _,a as v,b as y}from"./vec2-BA-LEgcg.js";import{d as b,r as x,s as S}from"./vec3f64-CbPwldcz.js";import{C,D as w,F as T,N as E,_ as ee,a as D,f as O,h as k,i as A,j,s as te}from"./vec3-mgEpaRyZ.js";import{r as ne,t as re}from"./mat4f64-E_FXCKxO.js";import{a as M}from"./DoubleArray-3j18yY5S.js";import{I as N,M as ie,c as ae,h as oe,i as se}from"./aaBoundingBox-C12v4UkL.js";import{i as ce}from"./uuid-xx6QWOZ-.js";import{i as le}from"./projectBuffer-B-afIGqe.js";import{D as ue,w as de,x as fe}from"./mat4-CmtBNVDy.js";import{t as pe}from"./signal-BlyNwUjv.js";import{r as me,t as he}from"./vec4f64-BVLRhYcJ.js";import{c as ge,p as _e,s as ve}from"./enums-DkCFWTlr.js";import{n as ye}from"./vec2f64-C5Ma3aci.js";import{n as be,t as xe}from"./Indices-CLqnxyCN.js";import{S as Se,l as Ce,n as we}from"./plane-DxF7WFg4.js";import{i as Te}from"./mathUtils-DNa5017A.js";import{i as Ee}from"./ray-BoVkESg_.js";import{At as De,Et as Oe,F as ke,Ft as Ae,G as je,H as Me,It as Ne,L as Pe,M as Fe,Nt as Ie,Ot as Le,Q as Re,R as ze,U as Be,V as Ve,W as He,Y as Ue,_t as We,at as Ge,bt as Ke,d as qe,et as Je,f as Ye,ht as Xe,kt as Ze,m as Qe,ot as P,p as $e,q as et,rt as tt,tt as F,u as nt,z as rt}from"./VertexColor.glsl-d8-39bjc.js";import{r as I}from"./orientedBoundingBox-IkJ_qoz3.js";import{E as it,d as at,r as ot,w as st}from"./getEmissions.glsl-BAAu6YCo.js";import{t as ct}from"./NoParameters-ZDc3QXO4.js";import{a as L,i as R,n as lt,t as z}from"./Texture2DPassUniform-DmlRZeJi.js";import{n as ut}from"./sphere-dNAX5V9F.js";import{i as dt,n as ft,s as pt}from"./InterleavedLayout-DCoaJu4J.js";import{a as mt,t as ht}from"./doublePrecisionUtils-4MqOECUj.js";import{n as B,r as gt,t as V}from"./vec3f32-CQLLad-g.js";import{o as _t,r as vt,s as yt,u as bt}from"./RenderingContext-BZyMirnn.js";import{t as xt}from"./Octree-PgqZxkP4.js";import{i as St,n as Ct,r as wt,t as Tt}from"./ShaderTechnique-CB2xpXJL.js";function Et(e){return Dt.has(e)}var Dt=new Set(`position.normal.normalCompressed.uv0.size.rotation.offset.perspectiveDivide.centerOffset.groundDistance.previousDelta.lineParameters.sizeFeatureAttribute.profileRight.profileUp.pathVertexInfo.profileRotation.pathRotationUp.pathMaxStretchDistance.featureAttribute.position.size.sizeFeatureAttribute.profileRight.profileUp.profileRotation.pathRotationUp.pathMaxStretchDistance`.split(`.`)),Ot=class{constructor(){this.box=ie(),this.sphere=new ut}};function kt(e,t,n){let r=ae(t,jt),i=oe(t,Mt);if(de(n)){let t=ee(At,n[12],n[13],n[14]);w(H,r,t),w(U,i,t),N(e,H),N(e,U)}else if(O(H,r,n),N(e,H),!te(r,i)){O(U,i,n),N(e,U);for(let t=0;t<3;++t)C(H,r),C(U,i),H[t]=i[t],U[t]=r[t],O(H,H,n),O(U,U,n),N(e,H),N(e,U)}}var At=x(),H=x(),U=x(),jt=x(),Mt=x();function Nt(e,t){return e??=[],e.push(t),e}function Pt(e,t){if(e==null)return null;let n=e.filter(e=>e!==t);return n.length===0?null:n}function Ft(e,t,n,r,i){It[0]=e.get(t,0),It[1]=e.get(t,1),It[2]=e.get(t,2),ht(It,W,3),n.set(i,0,W[0]),r.set(i,0,W[1]),n.set(i,1,W[2]),r.set(i,1,W[3]),n.set(i,2,W[4]),r.set(i,2,W[5])}var It=x(),W=new Float32Array(6),Lt=class{constructor(e={}){this.id=a(),this.type=0,this._highlightIds=new Set,this._shaderTransformation=null,this._visible=!0,this.castShadow=e.castShadow??!0,this.usesVerticalDistanceToGround=e.usesVerticalDistanceToGround??!1,this.graphicUid=e.graphicUid,this.layerViewUid=e.layerViewUid,e.isElevationSource&&(this.lastValidElevationBB=ie()),this._geometries=e.geometries?Array.from(e.geometries):[]}dispose(){this._geometries.length=0}get layer(){return this._layer}set layer(e){dt(this._layer==null||e==null,`Object3D can only be added to a single Layer`),this._layer=e}addGeometry(e){e.visible=this._visible,this._geometries.push(e);for(let t of this._highlightIds)e.addHighlight(t);this._emit(`geometriesChanged`,{object:this,removed:[],added:[e]}),this._highlightIds.size&&this._emit(`highlightChanged`,this),this._invalidateBoundingVolume()}removeGeometry(e){let t=this._geometries.splice(e,1)[0];if(t){for(let e of this._highlightIds)t.removeHighlight(e);this._emit(`geometriesChanged`,{object:this,removed:[t],added:[]}),this._highlightIds.size&&this._emit(`highlightChanged`,this),this._invalidateBoundingVolume()}}removeAllGeometries(){for(;this._geometries.length>0;)this.removeGeometry(0)}replaceGeometries(e){let t=this._geometries,n=Array.from(e);for(let e of t)for(let t of this._highlightIds)e.removeHighlight(t);for(let e of n){e.visible=this._visible;for(let t of this._highlightIds)e.addHighlight(t)}this._geometries=n,this._invalidateBoundingVolume(),this._emit(`geometriesChanged`,{object:this,removed:t,added:n}),this._highlightIds.size&&this._emit(`highlightChanged`,this)}geometryVertexAttributeUpdated(e,t,n=!1){this._emit(`attributesChanged`,{object:this,geometry:e,attribute:t,sync:n}),Et(t)&&this._invalidateBoundingVolume()}get visible(){return this._visible}set visible(e){if(this._visible!==e){this._visible=e;for(let e of this._geometries)e.visible=this._visible;this._emit(`visibilityChanged`,this)}}maskOccludee(){let e=new Ne;for(let t of this._geometries)t.occludees=Nt(t.occludees,e);return this._emit(`occlusionChanged`,this),e}removeOcclude(e){for(let t of this._geometries)t.occludees=Pt(t.occludees,e);this._emit(`occlusionChanged`,this)}highlight(e){let t=new Ae(e);for(let e of this._geometries)e.addHighlight(t);return this._emit(`highlightChanged`,this),this._highlightIds.add(t),t}removeHighlight(e){this._highlightIds.delete(e);for(let t of this._geometries)t.removeHighlight(e);this._emit(`highlightChanged`,this)}removeStateID(e){e.channel===0?this.removeHighlight(e):this.removeOcclude(e)}getCombinedStaticTransformation(e,t){return ue(t,this.transformation,e.transformation)}getCombinedShaderTransformation(e,t=re()){return ue(t,this.effectiveTransformation,e.transformation)}get boundingVolumeWorldSpace(){return this._bvWorldSpace||(this._bvWorldSpace=new Ot,this._validateBoundingVolume(this._bvWorldSpace,0)),this._bvWorldSpace}get boundingVolumeObjectSpace(){return this._bvObjectSpace||(this._bvObjectSpace=new Ot,this._validateBoundingVolume(this._bvObjectSpace,1)),this._bvObjectSpace}_validateBoundingVolume(e,t){let n=t===1;for(let t of this._geometries){let r=t.boundingInfo;r&&kt(e.box,r.box,n?t.transformation:this.getCombinedShaderTransformation(t))}se(e.box,e.sphere.center);for(let t of this._geometries){let r=t.boundingInfo;if(r==null)continue;let i=n?t.transformation:this.getCombinedShaderTransformation(t),a=Te(i);O(Rt,r.sphere.center,i);let o=T(Rt,e.sphere.center),s=r.sphere.radius*a;e.sphere.radius=Math.max(e.sphere.radius,o+s)}}_invalidateBoundingVolume(){let e=this._bvWorldSpace?.sphere;this._bvObjectSpace=this._bvWorldSpace=void 0,this.layer&&e&&this.layer.notifyObjectBBChanged(this,e)}_emit(e,t){this.layer?.events.emit(e,t)}get geometries(){return this._geometries}get transformation(){return this._transformation??ne}set transformation(e){this._transformation=fe(this._transformation??re(),e),this._invalidateBoundingVolume(),this._emit(`transformationChanged`,this)}get shaderTransformation(){return this._shaderTransformation}set shaderTransformation(e){this._shaderTransformation=e?fe(this._shaderTransformation??re(),e):null,this._invalidateBoundingVolume(),this._emit(`shaderTransformationChanged`,this)}get effectiveTransformation(){return this.shaderTransformation??this.transformation}get test(){}},Rt=x(),zt=[`layerObjectAdded`,`layerObjectRemoved`,`layerObjectsAdded`,`layerObjectsRemoved`,`transformationChanged`,`shaderTransformationChanged`,`visibilityChanged`,`occlusionChanged`,`highlightChanged`,`geometriesChanged`,`attributesChanged`],Bt=class{constructor(e,t,n=``){this.stage=e,this.apiLayerViewUid=n,this.id=a(),this.events=new p,this.visible=!0,this.sliceable=!1,this._objectsAdded=[],this._handles=new o,this._objects=new Map,this._pickable=!0,this.visible=t?.visible??!0,this._pickable=t?.pickable??!0,this.updatePolicy=t?.updatePolicy??0,e.addLayer(this);for(let t of zt)this._handles.add(this.events.on(t,n=>e.handleEvent(t,n)))}destroy(){this._handles.size&&(this._handles.destroy(),this.stage.removeLayer(this),this.invalidateSpatialQueryAccelerator())}get objects(){return this._objects}getObject(t){return e(this._objects.get(t))}set pickable(e){this._pickable=e}get pickable(){return this._pickable&&this.visible}add(e){this._objects.set(e.id,e),e.layer=this,this.events.emit(`layerObjectAdded`,e),this._octree!=null&&this._objectsAdded.push(e)}remove(e){this._objects.delete(e.id)&&(this.events.emit(`layerObjectRemoved`,e),e.layer=null,this._octree!=null&&(t(this._objectsAdded,e)||this._octree.remove([e])))}addMany(e){for(let t of e)this._objects.set(t.id,t),t.layer=this;this.events.emit(`layerObjectsAdded`,e),this._octree!=null&&this._objectsAdded.push(...e)}removeMany(e){let n=[];for(let t of e)this._objects.delete(t.id)&&n.push(t);if(n.length!==0&&(this.events.emit(`layerObjectsRemoved`,n),n.forEach(e=>e.layer=null),this._octree!=null)){for(let e=0;e<n.length;)t(this._objectsAdded,n[e])?(n[e]=n[n.length-1],--n.length):++e;this._octree.remove(n)}}commit(){this.stage.commitLayer(this)}sync(){this.updatePolicy!==1&&this.stage.syncLayer(this.id)}notifyObjectBBChanged(e,t){this._octree!=null&&!this._objectsAdded.includes(e)&&this._octree.update(e,t)}getSpatialQueryAccelerator(){return this._octree==null&&this._objects.size>50?(this._octree=new xt(e=>e.boundingVolumeWorldSpace.sphere),this._octree.add(this._objects.values())):this._octree!=null&&this._objectsAdded.length>0&&(this._octree.add(this._objectsAdded),this._objectsAdded.length=0),this._octree}invalidateSpatialQueryAccelerator(){this._octree=u(this._octree),this._objectsAdded.length=0}get test(){}},Vt,Ht=class extends d{static{Vt=this}constructor(e){super(e),this.type=`foggy`,this.fogStrength=.5}clone(){return new Vt({fogStrength:this.fogStrength})}get scattering(){return r(Vt.minScattering,Vt.maxScattering,this.fogStrength**3)}static{this.minScattering=3e-5}static{this.maxScattering=.005}};i([c({foggy:`foggy`}),l({json:{write:{isRequired:!0}}})],Ht.prototype,`type`,void 0),i([l({type:Number,nonNullable:!0,range:{min:0,max:1},json:{write:!0}})],Ht.prototype,`fogStrength`,void 0),Ht=Vt=i([s(`esri.views.3d.environment.FoggyWeather`)],Ht);var Ut=Ht,Wt=class extends ot{constructor(){super(...arguments),this.hasFog=!1}};i([at()],Wt.prototype,`hasFog`,void 0);var Gt=class extends Wt{constructor(){super(...arguments),this.hasEmissive=!1}};i([at()],Gt.prototype,`hasEmissive`,void 0);function Kt(e,t,n){e.push([`olidColor`,new I(t,n,4,!0)])}function qt(e,t=!1){return e<=1024?t?Array(e).fill(0):Array(e):new Float16Array(e)}function Jt(e,t,r){let i=e.isGeographic&&t,{metersPerUnit:a}=e,o=0;return i?(a=1,o=n(r)):e.isGeographic?a=m(e).metersPerDegree:e.isWebMercator&&(o=h(r)),a*Math.max(.2,Math.cos(o))}var G={dash:[4,3],dot:[1,3],"long-dash":[8,3],"short-dash":[4,1],"short-dot":[1,1]},Yt={dash:G.dash,"dash-dot":[...G.dash,...G.dot],dot:G.dot,"long-dash":G[`long-dash`],"long-dash-dot":[...G[`long-dash`],...G.dot],"long-dash-dot-dot":[...G[`long-dash`],...G.dot,...G.dot],none:null,"short-dash":G[`short-dash`],"short-dash-dot":[...G[`short-dash`],...G[`short-dot`]],"short-dash-dot-dot":[...G[`short-dash`],...G[`short-dot`],...G[`short-dot`]],"short-dot":G[`short-dot`],solid:null},Xt=class{constructor(e,t,n){this.image=e,this.width=t,this.length=n,this.uuid=ce()}};function Zt(e){return e!=null&&`image`in e}function Qt(e,t){return e==null?e:{pattern:e.slice(),pixelRatio:t}}function $t(e){return{pattern:[e,e],pixelRatio:2}}function en(e){switch(e?.type){case`style`:return tn(e.style);case`template`:return nn(e.normalizedDashTemplate);case`image`:return new Xt(e.image,e.width,e.length);case void 0:case null:return null}return null}function tn(e){return e==null?null:Qt(Yt[e],8)}function nn({dashTemplate:e,hidesLine:t}){return Qt(t||e.length===0?null:e,8)}function rn(e){switch(e?.type){case`style`:return e.style===`none`;case`template`:return e.normalizedDashTemplate.hidesLine;case`image`:case void 0:case null:return!1}return!1}function an(e,t,n=null){let r=[],i=t.mapPositions,a=on(t,r),o=a.data,s=a.indices.length,c=be(s);return sn(t,r,c),un(t,r,c),cn(t,r,c),ln(t,r,a.indices,c),dn(t,r,a.indices,c),fn(t,r),pn(t,r,a.indices,c),mn(e,t,r,o),n!=null&&Kt(r,n,c),new F(e,r,i)}function on(e,t){let{attributeData:{position:n},removeDuplicateStartEnd:r}=e,i=n.length/3,a=i>2&&hn(n)&&r,o=i-+!!a,s=Array(2*(o-1)),c=a?n.slice(0,-3):n,l=0;for(let e=0;e<o-1;e++)s[l++]=e,s[l++]=e+1;let u=new I(c,s,3,a);return t.push([`position`,u]),u}function sn(e,t,n){if(e.attributeData.colorFeature!=null)return;let r=e.attributeData.color;t.push([`color`,new I(r??me,n,4)])}function cn(e,t,n){e.attributeData.normal&&t.push([`normal`,new I(e.attributeData.normal,n,3)])}function ln(e,t,n,r){let i=e.attributeData.colorFeature;i!=null&&(typeof i==`number`?t.push([`colorFeatureAttribute`,new I([i],r,1,!0)]):t.push([`colorFeatureAttribute`,new I(i,n,1,!0)]))}function un(e,t,n){e.attributeData.sizeFeature??t.push([`size`,new I([e.attributeData.size??1],n,1,!0)])}function dn(e,t,n,r){let i=e.attributeData.sizeFeature;i!=null&&(typeof i==`number`?t.push([`sizeFeatureAttribute`,new I([i],r,1,!0)]):t.push([`sizeFeatureAttribute`,new I(i,n,1,!0)]))}function fn(e,t){let{attributeData:{position:n,timeStamps:r}}=e;if(!r)return;let i=n.length/3,a=Array(2*(i-1)),o=0;for(let e=0;e<i-1;e++)a[o++]=e,a[o++]=e+1;t.push([`timeStamps`,new I(r,a,4,!0)])}function pn(e,t,n,r){let i=e.attributeData.opacityFeature;i!=null&&(typeof i==`number`?t.push([`opacityFeatureAttribute`,new I([i],r,1,!0)]):t.push([`opacityFeatureAttribute`,new I(i,n,1,!0)]))}function mn(e,{overlayInfo:t},n,r){let i=e.parameters;if(t==null||!gn(i)||i.stipplePattern==null)return;let{renderCoordsHelper:a,spatialReference:o}=t,s=o.isGeographic&&a.viewingMode===1,c=i.worldSized||Zt(i.stipplePattern);if(!c&&!s)return;let l=r;if(s){let e=M(r.length),t=m(o);for(let n=0;n<e.length;n+=3)le(r,n,e,n,t);l=e}let u=r.length/3,d=P(u+1),f=a.viewingMode===1,p=_n,h=vn,g=0,_=0,b=0;y(p,l[_++],l[_++]),_++,d[0]=0;for(let e=1;e<u+1;++e){e===u&&(_=0);let t=_;y(h,l[_++],l[_++]),_++;let n=(r[b+1]+r[t+1])/2,i=c?Jt(o,f,n):1;g+=v(p,h)*i,d[e]=g,[p,h]=[h,p],b=t}n.push([`distanceToStart`,new I(d,n[0][1].indices,1,!0)])}function hn(e){let t=e.length;return e[0]===e[t-3]&&e[1]===e[t-2]&&e[2]===e[t-1]}function gn(e){return`stipplePattern`in e}var _n=ye(),vn=ye();function yn(e,t){let n=qt(e.length*4),r=e[0],i=e[e.length-1];for(let a=0;a<e.length;a++)n[a*4]=e[a],n[a*4+1]=r,n[a*4+2]=i,n[a*4+3]=t+.5;return n}function bn(e,t){let n=e[t],r=e[t+1],i=e[t+2];return Math.sqrt(n*n+r*r+i*i)}function xn(e,t){let n=e[t],r=e[t+1],i=e[t+2],a=1/Math.sqrt(n*n+r*r+i*i);e[t]*=a,e[t+1]*=a,e[t+2]*=a}function Sn(e,t,n){e[t]*=n,e[t+1]*=n,e[t+2]*=n}function Cn(e,t,n,r,i,a=t){i||=e,i[a]=e[t]+n[r],i[a+1]=e[t+1]+n[r+1],i[a+2]=e[t+2]+n[r+2]}function wn(e){e.uniforms.add(new He(`alignPixelEnabled`,e=>e.alignPixelEnabled)),e.code.add(R`vec4 alignToPixelCenter(vec4 clipCoord, vec2 widthHeight) {
if (!alignPixelEnabled)
return clipCoord;
vec2 xy = vec2(0.500123) + 0.5 * clipCoord.xy / clipCoord.w;
vec2 pixelSz = vec2(1.0) / widthHeight;
vec2 ij = (floor(xy * widthHeight) + vec2(0.5)) * pixelSz;
vec2 result = (ij * 2.0 - vec2(1.0)) * clipCoord.w;
return vec4(result, clipCoord.zw);
}`),e.code.add(R`vec4 alignToPixelOrigin(vec4 clipCoord, vec2 widthHeight) {
if (!alignPixelEnabled)
return clipCoord;
vec2 xy = vec2(0.5) + 0.5 * clipCoord.xy / clipCoord.w;
vec2 pixelSz = vec2(1.0) / widthHeight;
vec2 ij = floor((xy + 0.5 * pixelSz) * widthHeight) * pixelSz;
vec2 result = (ij * 2.0 - vec2(1.0)) * clipCoord.w;
return vec4(result, clipCoord.zw);
}`)}var Tn=.5;function En(e,t){let n=e.vertex;e.include(Me),e.attributes.add(`position`,`vec3`),e.vertex.inputs.add(`position`,()=>`position`),e.attributes.add(`normal`,`vec3`),t.hasVertexCenterOffset?e.attributes.add(`centerOffset`,`vec3`):n.constants.add(`centerOffset`,`vec3`,[0,0,0]),e.attributes.add(`groundDistance`,`float`),ze(n,t),Pe(n,t),n.uniforms.add(Ke,new lt(`polygonOffset`,e=>e.shaderPolygonOffset),new Le(`aboveGround`,e=>e.camera.aboveGround?1:-1)),t.hasVerticalOffset&&ke(n),n.code.add(R`struct ProjectHUDAux {
vec3 posModel;
vec3 posView;
vec3 vnormal;
float distanceToCamera;
float absCosAngle;
};`),n.code.add(R`float applyHUDViewDependentPolygonOffset(float pointGroundDistance, float absCosAngle, inout vec3 posView) {
float pointGroundSign = sign(pointGroundDistance);
if (pointGroundSign == 0.0) {
pointGroundSign = aboveGround;
}
float groundRelative = aboveGround * pointGroundSign;
if (polygonOffset > .0) {
float cosAlpha = clamp(absCosAngle, 0.01, 1.0);
float tanAlpha = sqrt(1.0 - cosAlpha * cosAlpha) / cosAlpha;
float factor = (1.0 - tanAlpha / viewport[2]);
if (groundRelative > 0.0) {
posView *= factor;
}
else {
posView /= factor;
}
}
return groundRelative;
}`),(!t.draped||t.hasVerticalOffset)&&n.uniforms.add(Oe),t.draped||(n.uniforms.add(new Le(`hudPixelSizePerDistance`,e=>Math.tan(e.camera.fovY/2)/(e.camera.fullViewport[2]/2))),n.code.add(R`
      void applyHUDVerticalGroundOffset(vec3 normalModel, inout vec3 posModel, inout vec3 posView) {
        float distanceToCamera = length(posView);

        // Compute offset in world units for a half pixel shift
        float pixelOffset = distanceToCamera * hudPixelSizePerDistance * ${R.float(.5)};

        // Apply offset along normal in the direction away from the ground surface
        vec3 modelOffset = normalModel * aboveGround * pixelOffset;

        // Apply the same offset also on the view space position
        vec3 viewOffset = (viewNormal * vec4(modelOffset, 1.0)).xyz;

        posModel += modelOffset;
        posView += viewOffset;
      }
    `)),t.screenCenterOffsetUnitsEnabled&&rt(n),t.hasScreenSizePerspective&&Be(n),n.code.add(R`
    vec4 projectPositionHUD(out ProjectHUDAux aux) {
      float pointGroundDistance = groundDistance;
      aux.posModel = position;
      aux.posView = (view * vec4(aux.posModel, 1.0)).xyz;
      aux.vnormal = normal;
      ${t.draped?``:`applyHUDVerticalGroundOffset(aux.vnormal, aux.posModel, aux.posView);`}

      // Screen sized offset in world space, used for example for line callouts
      // Note: keep this implementation in sync with the CPU implementation, see
      //   - MaterialUtil.verticalOffsetAtDistance
      //   - HUDMaterial.applyVerticalOffsetTransformation

      aux.distanceToCamera = length(aux.posView);

      vec3 viewDirObjSpace = normalize(cameraPosition - aux.posModel);
      float cosAngle = dot(aux.vnormal, viewDirObjSpace);

      aux.absCosAngle = abs(cosAngle);

      ${t.hasScreenSizePerspective&&(t.hasVerticalOffset||t.screenCenterOffsetUnitsEnabled)?`vec3 perspectiveFactor = screenSizePerspectiveScaleFactor(aux.absCosAngle, aux.distanceToCamera, screenSizePerspectiveAlignment);`:``}

      ${t.hasVerticalOffset?t.hasScreenSizePerspective?`float verticalOffsetScreenHeight = applyScreenSizePerspectiveScaleFactorFloat(verticalOffset.x, perspectiveFactor);`:`float verticalOffsetScreenHeight = verticalOffset.x;`:``}

      ${t.hasVerticalOffset?R`
            float worldOffset = clamp(verticalOffsetScreenHeight * verticalOffset.y * aux.distanceToCamera, verticalOffset.z, verticalOffset.w);
            vec3 modelOffset = aux.vnormal * worldOffset;
            aux.posModel += modelOffset;
            vec3 viewOffset = (viewNormal * vec4(modelOffset, 1.0)).xyz;
            aux.posView += viewOffset;
            // Since we elevate the object, we need to take that into account
            // in the distance to ground
            pointGroundDistance += worldOffset;`:``}

      float groundRelative = applyHUDViewDependentPolygonOffset(pointGroundDistance, aux.absCosAngle, aux.posView);

      ${t.screenCenterOffsetUnitsEnabled?``:R`
            // Apply x/y in view space, but z in screen space (i.e. along posView direction)
            aux.posView += vec3(centerOffset.x, centerOffset.y, 0.0);

            // Same material all have same z != 0.0 condition so should not lead to
            // branch fragmentation and will save a normalization if it's not needed
            if (centerOffset.z != 0.0) {
              aux.posView -= normalize(aux.posView) * centerOffset.z;
            }
          `}

      vec4 posProj = proj * vec4(aux.posView, 1.0);

      ${t.screenCenterOffsetUnitsEnabled?t.hasScreenSizePerspective?`float centerOffsetY = applyScreenSizePerspectiveScaleFactorFloat(centerOffset.y, perspectiveFactor);`:`float centerOffsetY = centerOffset.y;`:``}

      ${t.screenCenterOffsetUnitsEnabled?`posProj.xy += vec2(centerOffset.x, centerOffsetY) * pixelRatio * 2.0 / viewport.zw * posProj.w;`:``}

      // constant part of polygon offset emulation
      posProj.z -= groundRelative * polygonOffset * posProj.w;
      return posProj;
    }
  `)}var Dn=R`vec4(0.0, 0.0, 2.0, 1.0)`,On=class extends ct{constructor(){super(...arguments),this.effect=0,this.fadeFactor=pe(1)}};function kn(e){let t=new mt;return t.include(Ze),t.outputs.add(`fragColor`,`vec4`,0),t.fragment.uniforms.add(new z(`colorTexture`,e=>e.color),new z(`emissionTexture`,e=>e.emission),new z(`focusArea`,e=>e.focusArea),new Ye(`focusAreaEffectMode`,e=>e.effect),new lt(`fadeFactor`,e=>e.fadeFactor.value)).constants.add(`EffectBright`,`int`,0).code.add(`float getLuminance(in vec4 color) { return color.r * 0.25 + color.g * 0.5 + color.b * 0.25; }`).main.add(`
      float mask = texture(focusArea, uv).r;
      
      if (focusAreaEffectMode == EffectBright) {
        vec4 color = texture(colorTexture, uv);
        float luminance = getLuminance(color);
        fragColor = mask > 0.0 ? color : mix(color, vec4(0.55 * luminance + 0.45), fadeFactor);
      } else {
        if(mask > 0.0) discard;
        fragColor = vec4(vec3(0.0), fadeFactor * 0.67);
      }
  `),e.hasEmissive&&(t.outputs.add(`fragEmission`,`vec4`,1),t.fragment.main.add(R`if (focusAreaEffectMode == EffectBright) {
vec4 color = texture(emissionTexture, uv);
float luminance = getLuminance(color);
fragEmission = mask > 0.0 ? color : mix(color, vec4(0.67 * luminance), fadeFactor);
} else
fragEmission = vec4(vec3(0.0), fadeFactor * 0.9);`)),t}var An=Object.freeze(Object.defineProperty({__proto__:null,FocusAreaPassParameters:On,build:kn},Symbol.toStringTag,{value:`Module`})),jn=class extends Tt{constructor(){super(...arguments),this.shader=new Ct(An,()=>f(()=>import(`./FocusArea.glsl-CLQd5Z_v.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83]),import.meta.url)),this.ignoreUnused=!0}initializePipeline(){return vt({colorWrite:_t,blending:bt})}};jn=i([s(`esri.views.3d.webgl-engine.effects.focusArea.FocusAreaTechnique`)],jn);var K=class extends wt{constructor(e){super({...e,view:e.focusAreasView.view}),this.consumes={required:[St.FOCUSAREA,St.FOCUSAREA_MASK]},this.produces=St.FOCUSAREA,this._fadeDirection=0,this._configuration=new Gt,this._passParameters=new On}fadeOut(e){this.removeAllHandles(),this._startTime=null,this._fadeDirection=1,this.addHandles(g(()=>this._passParameters.fadeFactor.value,t=>{t===0&&(this.removeAllHandles(),e())})),this.requestRender(2)}precompile(){this._configuration.hasEmissive=this.bindParameters.emissions!==0,this.techniques.precompile(jn,this._configuration)}render(e){let t=this.bindParameters;this._startTime??=this.view.stage?.renderer.renderContext.time;let n=this.view.qualitySettings.fadeDuration,r=n>0?Math.min(n,this.view.stage?.renderer.renderContext.time-this._startTime)/n:1,i=this.renderingContext,a=this.techniques.get(jn,this._configuration),o=this.input,s=e.find(({name:e})=>e===St.FOCUSAREA_MASK),c=this.focusAreasView.style===`bright`;this._passParameters.color=this._passParameters.emission=i.emptyTexture,this._passParameters.focusArea=s.getTexture(),this._passParameters.effect=Mn[this.focusAreasView.style],this._passParameters.fadeFactor.value=this._fadeDirection===0?r:1-r;let l=t.camera,u=l.fullViewport[2],d=l.fullViewport[3],f=c?this.fboCache.acquire(u,d,this.produces):o;if(c){if(this._passParameters.color=o.getTexture(),this._configuration.hasEmissive){this._passParameters.emission=o.getTexture(ge);let e=this._passParameters.emission?.descriptor.internalFormat===_e.RGBA16F?8:5;f.acquireColor(ge,e,`emissive`)}f.moveAttachments(o),i.bindFramebuffer(f.fbo),i.setClearColor(0,0,0,0),i.clear(16384)}else i.bindFramebuffer(f.fbo);return i.bindTechnique(a,t,this._passParameters),i.screen.draw(),r<1&&this.requestRender(2),f}};i([l()],K.prototype,`consumes`,void 0),i([l()],K.prototype,`produces`,void 0),i([l({constructOnly:!0})],K.prototype,`focusAreasView`,void 0),K=i([s(`esri.views.3d.webgl-engine.effects.focusArea.FocusArea`)],K);var Mn={bright:0,dark:1},Nn=e=>e?Mn[e]:0;function Pn(e){let t=new mt;t.include(En,e),t.vertex.include(et,e);let{output:n,hasOcclusionTexture:r,signedDistanceFieldEnabled:i,pixelSnappingEnabled:a,hasEmission:o,hasScreenSizePerspective:s,debugDrawLabelBorder:c,hasVVSize:l,hasVVColor:u,hasRotation:d,occludedFragmentFade:f,sampleSignedDistanceFieldTexelCenter:p,hasVertexColor:m,hasVertexSize:h,hasVertexRotation:g,hasVertexUVi:_}=e;t.include(Me),t.include(Qe,e),t.include(je,e),t.include(nt,e);let{vertex:v,fragment:b}=t;b.include($e),b.code.add(R`
    vec4 applyFocusAreaStyle(vec4 color, int style) {
      const float factor = 0.46;
      const float factorBright = 0.32;

      if (style == ${R.int(0)}) {
        float luma = (color.r + color.g + color.b) / 3.0;
        float bright = luma * (1.0 - 0.6 * factorBright) + 0.6 * factorBright * color.a;
        float brightScaled = bright * factorBright;
        return vec4(brightScaled, brightScaled, brightScaled, color.a * factorBright);
      }

      float darkScaled = factor * factor;
      return vec4(color.rgb * darkScaled, color.a * factor);
    }
  `),t.varyings.add(`vcolor`,`vec4`),t.varyings.add(`vtc`,`vec2`),t.varyings.add(`vsize`,`vec2`);let x=n===10;v.uniforms.add(Ke,new We(`screenOffset`,(e,t)=>y(Ln,e.screenOffset[0]*2*t.camera.pixelRatio,e.screenOffset[1]*2*t.camera.pixelRatio)),new We(`anchorPosition`,e=>In(e)),new Xe(`materialColor`,({color:e})=>e),new lt(`materialRotation`,e=>e.rotation),new We(`materialSize`,e=>e.size),new z(`tex`,e=>e.texture)),rt(v),i&&(v.uniforms.add(new Xe(`outlineColor`,e=>e.outlineColor)),b.uniforms.add(new Xe(`outlineColor`,e=>Fn(e)?e.outlineColor:he),new lt(`outlineSize`,e=>Fn(e)?e.outlineSize:0))),a&&v.include(wn),s&&(Ve(v),Be(v)),c&&t.varyings.add(`debugBorderCoords`,`vec4`),t.attributes.add(`uv0`,`vec2`),_&&t.attributes.add(`uvi`,`vec4`),m&&t.attributes.add(`color`,`vec4`),h&&t.attributes.add(`size`,`vec2`),g&&t.attributes.add(`rotation`,`float`),(l||u)&&t.attributes.add(`featureAttribute`,`vec4`),v.main.add(R`
    ProjectHUDAux projectAux;
    vec4 posProj = projectPositionHUD(projectAux);
    forwardObjectAndLayerIdColor();

    if (rejectBySlice(projectAux.posModel)) {
      gl_Position = ${Dn};
      return;
    }

    vec2 vertexSize = materialSize${L(h,` * size`)};
    vec2 inputSize;
    ${L(s,R`
        inputSize = screenSizePerspectiveScaleVec2(vertexSize, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspective);
        vec2 screenOffsetScaled = screenSizePerspectiveScaleVec2(screenOffset, projectAux.absCosAngle, projectAux.distanceToCamera, screenSizePerspectiveAlignment);`,R`
        inputSize = vertexSize;
        vec2 screenOffsetScaled = screenOffset;`)}
    ${L(l,R`inputSize *= vvScale(featureAttribute).xx;`)}

    vec2 combinedSize = inputSize * pixelRatio;
    vec4 quadOffset = vec4(0.0);
  `);let S=R`
  ${L(_,R`
    vec2 texSize = vec2(textureSize(tex, 0));
    vec2 uv = mix(uvi.xy, uvi.zw, bvec2(uv0)) / texSize;
    `,R`
    vec2 uv = mix(vec2(0.), vec2(1.), bvec2(uv0));
    `)}

    quadOffset.xy = (uv0 - anchorPosition) * 2.0 * combinedSize;

    ${L(d,R`
        float angle = radians(materialRotation${L(g,` + rotation`)});
        float cosAngle = cos(angle);
        float sinAngle = sin(angle);
        mat2 rotate = mat2(cosAngle, -sinAngle, sinAngle,  cosAngle);

        quadOffset.xy = rotate * quadOffset.xy;
      `)}

    quadOffset.xy = (quadOffset.xy + screenOffsetScaled) / viewport.zw * posProj.w;
  `,C=a?i?R`posProj = alignToPixelOrigin(posProj, viewport.zw) + quadOffset;`:R`posProj += quadOffset;
if (inputSize.x == vertexSize.x) {
posProj = alignToPixelOrigin(posProj, viewport.zw);
}`:R`posProj += quadOffset;`;v.include(qe),v.main.add(R`
    ${S}
    ${u?`vcolor = interpolateVVColor(featureAttribute.y) * materialColor;`:m?`vcolor = color * materialColor;`:`vcolor = materialColor;`}

    ${L(n===11,R`vcolor.a = 1.0;`)}

    bool alphaDiscard = vcolor.a < alphaCutoff;
    ${L(i,`alphaDiscard = alphaDiscard && outlineColor.a < alphaCutoff;`)}
    if (alphaDiscard) {
      // "early discard" if both symbol color (= fill) and outline color (if applicable) are transparent
      gl_Position = vec4(1e38, 1e38, 1e38, 1.0);
      return;
    } else {
      ${C}
      gl_Position = posProj;
    }

    vtc = uv;

    ${L(c,R`debugBorderCoords = vec4(uv0, 1.5 / combinedSize);`)}
    vsize = inputSize;
  `);let w=it(n)&&e.hasFocusAreaStyle&&!e.draped;switch(b.uniforms.add(new z(`tex`,e=>e.texture)),w&&b.uniforms.add(new Ye(`focusAreaStyle`,e=>Nn(e.focusAreaStyle))),f&&!x&&(b.include(Ie),b.uniforms.add(new De(`depthMap`,e=>e.mainDepth),new lt(`occludedOpacity`,e=>e.occludedFragmentOpacity?.value??1))),r&&b.uniforms.add(new De(`texOcclusion`,e=>e.hudOcclusion?.attachment)),c?b.main.add(`
        float isBorder = float(any(lessThan(debugBorderCoords.xy, debugBorderCoords.zw)) || any(greaterThan(debugBorderCoords.xy, 1.0 - debugBorderCoords.zw)));
        // don't discard fragments on debug border
        float textureAlphaCutoff = isBorder > 0.0 ? 0.0 : alphaCutoff;
      `):b.main.add(`float textureAlphaCutoff = alphaCutoff;`),b.main.add(`vec2 samplePos = vtc;`),p&&b.main.add(R`float txSize = float(textureSize(tex, 0).x);
float texelSize = 1.0 / txSize;
vec2 scaleFactor = (vsize - txSize) * texelSize;
samplePos += (vec2(1.0, -1.0) * texelSize) * scaleFactor;`),i?b.main.add(R`
      vec4 fillPixelColor = vcolor;

      // Get distance in output units (i.e. pixels)

      float sdf = texture(tex, samplePos).r;
      float pixelDistance = sdf * vsize.x;

      // Create smooth transition from the icon into its outline
      float fillAlphaFactor = clamp(0.5 - pixelDistance, 0.0, 1.0);
      fillPixelColor.a *= fillAlphaFactor;

      if (outlineSize > 0.25) {
        vec4 outlinePixelColor = outlineColor;
        float clampedOutlineSize = min(outlineSize, 0.5*vsize.x);

        // Create smooth transition around outline
        float outlineAlphaFactor = clamp(0.5 - (abs(pixelDistance) - 0.5*clampedOutlineSize), 0.0, 1.0);
        outlinePixelColor.a *= outlineAlphaFactor;

        if (
          outlineAlphaFactor + fillAlphaFactor < textureAlphaCutoff ||
          fillPixelColor.a + outlinePixelColor.a < alphaCutoff
        ) {
          discard;
        }

        // perform un-premultiplied over operator (see https://en.wikipedia.org/wiki/Alpha_compositing#Description)
        float compositeAlpha = outlinePixelColor.a + fillPixelColor.a * (1.0 - outlinePixelColor.a);
        vec3 compositeColor = vec3(outlinePixelColor) * outlinePixelColor.a +
                              vec3(fillPixelColor) * fillPixelColor.a * (1.0 - outlinePixelColor.a);

        ${L(!x,R`fragColor = vec4(compositeColor, compositeAlpha);`)}
      } else {
        if (fillAlphaFactor < textureAlphaCutoff) {
          discard;
        }

        ${L(!x,R`fragColor = premultiplyAlpha(fillPixelColor);`)}
      }

      // visualize SDF:
      // fragColor = vec4(clamp(-pixelDistance/vsize.x*2.0, 0.0, 1.0), clamp(pixelDistance/vsize.x*2.0, 0.0, 1.0), 0.0, 1.0);
      `):b.main.add(R`
        vec4 texColor = texture(tex, samplePos, -0.5);
        if (texColor.a < textureAlphaCutoff) {
          discard;
        }
        ${L(!x,R`fragColor = texColor * premultiplyAlpha(vcolor);`)}
      `),f&&!x&&b.main.add(R`
        float zSample = -linearizeDepth(texelFetch(depthMap, ivec2(gl_FragCoord.xy), 0).x);
        float zFragment = -linearizeDepth(gl_FragCoord.z);
        if (zSample < ${R.float(1-zn)} * zFragment) {
          fragColor *= occludedOpacity;
        }
      `),r&&b.main.add(`fragColor *= texelFetch(texOcclusion, ivec2(gl_FragCoord.xy), 0).r;`),!x&&c&&b.main.add(`fragColor = mix(fragColor, vec4(1.0, 0.0, 1.0, 1.0), isBorder * 0.5);`),n===2&&b.main.add(R`if (fragColor.a < alphaCutoff) {
discard;
}`),w&&b.main.add(R`fragColor = applyFocusAreaStyle(fragColor, focusAreaStyle);`),it(n)&&o&&b.main.add(`fragEmission = vec4(0.0);`),n){case 1:b.main.add(`
        fragColor = vec4(fragColor.rgb * floatBlendOutputScale, fragColor.a);
        fragAlpha = fragColor.a * floatBlendOutputScale;
      `);break;case 2:b.main.add(`fragColor.rgb /= fragColor.a;`);break;case 11:b.main.add(`outputObjectAndLayerIdColor();`);break;case 10:t.include(Fe,e),b.main.add(`outputHighlight(false);`)}return t}function Fn(e){return e.outlineColor[3]>0&&e.outlineSize>0}function In(e){return e.textureIsSignedDistanceField?Rn(e.anchorPosition,e.distanceFieldBoundingBox,Ln):_(Ln,e.anchorPosition),Ln}var Ln=ye();function Rn(e,t,n){y(n,e[0]*(t[2]-t[0])+t[0],e[1]*(t[3]-t[1])+t[1])}var zn=.08,Bn=Object.freeze(Object.defineProperty({__proto__:null,anchorPosition:In,build:Pn},Symbol.toStringTag,{value:`Module`})),Vn=class extends Tt{constructor(e,t){super(e,t,pt(Hn).concat(pt(Un(t)))),this.shader=new Ct(Bn,()=>f(()=>import(`./HUDMaterial.glsl-l2tV0oOl.js`),__vite__mapDeps([84,24,11,25,59,56,10,3,4,2,5,12,13,7,14,15,16,17,8,6,18,19,20,21,22,23,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,57,58,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83]),import.meta.url)),this.ignoreUnused=!0,this.primitiveType=ve.TRIANGLE_STRIP}initializePipeline(e){let{draped:t,output:n,depthTestEnabled:r}=e,i=st(n),a=r&&!t&&!i&&n!==10;return vt({blending:Re(n,!0),depthTest:r&&!t?{func:515}:null,depthWrite:a?yt:null,colorWrite:_t,polygonOffset:Ue(e)})}};Vn=i([s(`esri.views.3d.webgl-engine.shaders.HUDMaterialTechnique`)],Vn);var Hn=ft().vec2u8(`uv0`,{glNormalized:!0});function Un(e){let t=ft().vec3f(`position`).vec3f(`normal`).f32(`groundDistance`);return e.hasVertexCenterOffset&&(t=t.vec3f(`centerOffset`)),e.hasVertexColor&&(t=t.vec4u8(`color`,{glNormalized:!0})),e.hasVertexSize&&(t=t.vec2f(`size`)),e.hasVertexRotation&&(t=t.f32(`rotation`)),(e.hasVVColor||e.hasVVSize)&&(t=t.vec4f(`featureAttribute`)),e.hasVertexUVi&&(t=t.vec4i16(`uvi`)),Je()?t.vec4u8(`olidColor`):t}function Wn(){return Kn??=Gn(),Kn}function Gn(){let e=new I([0,0,0,255,255,0,255,255],[0,1,2,3],2,!0);return new tt([[`uv0`,e]])}var Kn=null,qn=[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]],Jn=[0,0,1,-1,0,0,1,0,0,0,-1,0,0,1,0,0,0,-1],Yn=[0,0,1,0,1,1,0,1],Xn=[0,1,2,2,3,0,4,0,3,3,7,4,1,5,6,6,2,1,1,0,4,4,5,1,3,2,6,6,7,3,5,4,7,7,6,5],Zn=Array(36);for(let e=0;e<6;e++)for(let t=0;t<6;t++)Zn[e*6+t]=e;var q=Array(36);for(let e=0;e<6;e++)q[e*6]=0,q[e*6+1]=1,q[e*6+2]=2,q[e*6+3]=2,q[e*6+4]=3,q[e*6+5]=0;function Qn(e,t){Array.isArray(t)||(t=[t,t,t]);let n=Array(24);for(let e=0;e<8;e++)n[e*3]=qn[e][0]*t[0],n[e*3+1]=qn[e][1]*t[1],n[e*3+2]=qn[e][2]*t[2];return new F(e,[[`position`,new I(n,Xn,3,!0)],[`normal`,new I(Jn,Zn,3)],[`uv0`,new I(Yn,q,2)]])}var $n=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,-.5,0],[0,.5,0]],er=[0,1,-1,1,1,0,0,1,1,-1,1,0,0,-1,-1,1,-1,0,0,-1,1,-1,-1,0],tr=[5,1,0,5,2,1,5,3,2,5,0,3,4,0,1,4,1,2,4,2,3,4,3,0],nr=[0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7];function rr(e,t){Array.isArray(t)||(t=[t,t,t]);let n=Array(18);for(let e=0;e<6;e++)n[e*3]=$n[e][0]*t[0],n[e*3+1]=$n[e][1]*t[1],n[e*3+2]=$n[e][2]*t[2];return new F(e,[[`position`,new I(n,tr,3,!0)],[`normal`,new I(er,nr,3)]])}var ir=B(-.5,0,-.5),ar=B(.5,0,-.5),or=B(0,0,.5),sr=B(0,.5,0),J=V(),Y=V(),X=V(),Z=V(),Q=V();j(J,ir,sr),j(Y,ir,ar),A(X,J,Y),k(X,X),j(J,ar,sr),j(Y,ar,or),A(Z,J,Y),k(Z,Z),j(J,or,sr),j(Y,or,ir),A(Q,J,Y),k(Q,Q);var cr=[ir,ar,or,sr],lr=[0,-1,0,X[0],X[1],X[2],Z[0],Z[1],Z[2],Q[0],Q[1],Q[2]],ur=[0,1,2,3,1,0,3,2,1,3,0,2],dr=[0,0,0,1,1,1,2,2,2,3,3,3];function fr(e,t){Array.isArray(t)||(t=[t,t,t]);let n=Array(12);for(let e=0;e<4;e++)n[e*3]=cr[e][0]*t[0],n[e*3+1]=cr[e][1]*t[1],n[e*3+2]=cr[e][2]*t[2];return new F(e,[[`position`,new I(n,ur,3,!0)],[`normal`,new I(lr,dr,3)]])}function pr(e,t,n,r,i={uv:!0}){let a=-Math.PI,o=Math.PI*2,s=-Math.PI/2,c=Math.PI,l=Math.max(3,Math.floor(n)),u=Math.max(2,Math.floor(r)),d=(l+1)*(u+1),f=P(d*3),p=P(d*3),m=P(d*2),h=[],g=0;for(let e=0;e<=u;e++){let n=[],r=e/u,i=s+r*c,d=Math.cos(i);for(let e=0;e<=l;e++){let s=e/l,c=a+s*o,u=Math.cos(c)*d,h=Math.sin(i),_=-Math.sin(c)*d;f[3*g]=u*t,f[3*g+1]=h*t,f[3*g+2]=_*t,p[3*g]=u,p[3*g+1]=h,p[3*g+2]=_,m[2*g]=s,m[2*g+1]=r,n.push(g),++g}h.push(n)}let _=[];for(let e=0;e<u;e++)for(let t=0;t<l;t++){let n=h[e][t],r=h[e][t+1],i=h[e+1][t+1],a=h[e+1][t];e===0?(_.push(n),_.push(i),_.push(a)):e===u-1?(_.push(n),_.push(r),_.push(i)):(_.push(n),_.push(r),_.push(i),_.push(i),_.push(a),_.push(n))}let v=[[`position`,new I(f,_,3,!0)],[`normal`,new I(p,_,3,!0)]];return i.uv&&v.push([`uv0`,new I(m,_,2,!0)]),i.offset&&(v[0][0]=`offset`,v.push([`position`,new I(Float64Array.from(i.offset),be(_.length),3,!0)])),new F(e,v)}function mr(e,t,n,r){let i=hr(t,n,r);return new F(e,i)}function hr(e,t,n){let r=e,i,a;if(n)i=[0,-1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,1,0],a=[0,1,2,0,2,3,0,3,4,0,4,1,1,5,2,2,5,3,3,5,4,4,5,1];else{let e=r*(1+Math.sqrt(5))/2;i=[-r,e,0,r,e,0,-r,-e,0,r,-e,0,0,-r,e,0,r,e,0,-r,-e,0,r,-e,e,0,-r,e,0,r,-e,0,-r,-e,0,r],a=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1]}for(let t=0;t<i.length;t+=3)Sn(i,t,e/bn(i,t));let o={};function s(t,n){t>n&&([t,n]=[n,t]);let r=t.toString()+`.`+n.toString();if(o[r])return o[r];let a=i.length;return i.length+=3,Cn(i,t*3,i,n*3,i,a),Sn(i,a,e/bn(i,a)),a/=3,o[r]=a,a}for(let e=0;e<t;e++){let e=a.length,t=Array(e*4);for(let n=0;n<e;n+=3){let e=a[n],r=a[n+1],i=a[n+2],o=s(e,r),c=s(r,i),l=s(i,e),u=n*4;t[u]=e,t[u+1]=o,t[u+2]=l,t[u+3]=r,t[u+4]=c,t[u+5]=o,t[u+6]=i,t[u+7]=l,t[u+8]=c,t[u+9]=o,t[u+10]=c,t[u+11]=l}a=t,o={}}let c=Ge(i);for(let e=0;e<c.length;e+=3)xn(c,e);return[[`position`,new I(Ge(i),a,3,!0)],[`normal`,new I(c,a,3,!0)]]}function gr(e,{normal:t,position:n,color:r,rotation:i,size:a,centerOffset:o,groundDistance:s,uvi:c,featureAttribute:l,olidColor:u=null}={}){let d=n?b(n):x(),f=t?b(t):S(0,0,1),p=s==null?[1]:[s],m=be(1),h=[[`position`,new I(d,m,3,!0)],[`normal`,new I(f,m,3,!0)]],g=a!=null&&a.length===2?a:null;if(g&&h.push([`size`,new I(g,m,2)]),i!=null&&h.push([`rotation`,new I([i],m,1,!0)]),r){let e=[r[0],r[1],r[2],r.length>3?r[3]:255];h.push([`color`,new I(e,m,4,!0)])}if(c&&h.push([`uvi`,new I(c,m,c.length)]),o&&h.push([`centerOffset`,new I(o,m,3)]),h.push([`groundDistance`,new I(p,m,1)]),l){let e=[l[0],l[1],l[2],l[3]];h.push([`featureAttribute`,new I(e,m,4)])}return u!=null&&Kt(h,u,m),new F(e,h,null,void 0,Wn())}function _r(e,t,n,r,i=!0,a=!0){let o=0,s=t,c=e,l=B(0,o,0),u=B(0,o+c,0),d=B(0,-1,0),f=B(0,1,0);r&&(o=c,u=B(0,0,0),l=B(0,o,0),d=B(0,1,0),f=B(0,-1,0));let p=[u,l],m=[d,f],h=n+2,g=Math.sqrt(c*c+s*s);if(r)for(let e=n-1;e>=0;e--){let t=2*Math.PI/n*e,r=B(Math.cos(t)*s,o,Math.sin(t)*s);p.push(r);let i=B(c*Math.cos(t)/g,-s/g,c*Math.sin(t)/g);m.push(i)}else for(let e=0;e<n;e++){let t=2*Math.PI/n*e,r=B(Math.cos(t)*s,o,Math.sin(t)*s);p.push(r);let i=B(c*Math.cos(t)/g,s/g,c*Math.sin(t)/g);m.push(i)}let _=[],v=[];if(i){for(let e=3;e<p.length;e++)_.push(1),_.push(e-1),_.push(e),v.push(0),v.push(0),v.push(0);_.push(p.length-1),_.push(2),_.push(1),v.push(0),v.push(0),v.push(0)}if(a){for(let e=3;e<p.length;e++)_.push(e),_.push(e-1),_.push(0),v.push(e),v.push(e-1),v.push(1);_.push(0),_.push(2),_.push(p.length-1),v.push(1),v.push(2),v.push(m.length-1)}let y=P(h*3);for(let e=0;e<h;e++)y[e*3]=p[e][0],y[e*3+1]=p[e][1],y[e*3+2]=p[e][2];let b=P(h*3);for(let e=0;e<h;e++)b[e*3]=m[e][0],b[e*3+1]=m[e][1],b[e*3+2]=m[e][2];return[[`position`,new I(y,_,3,!0)],[`normal`,new I(b,v,3,!0)]]}function vr(e,t,n,r,i,a=!0,o=!0){return new F(e,_r(t,n,r,i,a,o))}function yr(e,t,n,r,i,a,o){let s=i?gt(i):B(1,0,0),c=a?gt(a):B(0,0,0);o??=!0;let l=V();k(l,s);let u=V();E(u,l,Math.abs(t));let d=V();E(d,u,-.5),w(d,d,c);let f=B(0,1,0);Math.abs(1-D(l,f))<.2&&ee(f,0,0,1);let p=V();A(p,l,f),k(p,p),A(f,p,l);let m=r*2+(o?2:0),h=r+(o?2:0),g=P(m*3),_=P(h*3),v=P(m*2),y=Array(r*3*(o?4:2)),b=Array(r*3*(o?4:2));o&&(g[(m-2)*3]=d[0],g[(m-2)*3+1]=d[1],g[(m-2)*3+2]=d[2],v[(m-2)*2]=0,v[(m-2)*2+1]=0,g[(m-1)*3]=g[(m-2)*3]+u[0],g[(m-1)*3+1]=g[(m-2)*3+1]+u[1],g[(m-1)*3+2]=g[(m-2)*3+2]+u[2],v[(m-1)*2]=1,v[(m-1)*2+1]=1,_[(h-2)*3]=-l[0],_[(h-2)*3+1]=-l[1],_[(h-2)*3+2]=-l[2],_[(h-1)*3]=l[0],_[(h-1)*3+1]=l[1],_[(h-1)*3+2]=l[2]);let x=(e,t,n)=>{y[e]=t,b[e]=n},S=0,C=V(),T=V();for(let e=0;e<r;e++){let t=2*Math.PI/r*e;E(C,f,Math.sin(t)),E(T,p,Math.cos(t)),w(C,C,T),_[e*3]=C[0],_[e*3+1]=C[1],_[e*3+2]=C[2],E(C,C,n),w(C,C,d),g[e*3]=C[0],g[e*3+1]=C[1],g[e*3+2]=C[2],v[e*2]=e/r,v[e*2+1]=0,g[(e+r)*3]=g[e*3]+u[0],g[(e+r)*3+1]=g[e*3+1]+u[1],g[(e+r)*3+2]=g[e*3+2]+u[2],v[(e+r)*2]=e/r,v[e*2+1]=1;let i=(e+1)%r;x(S++,e,e),x(S++,e+r,e),x(S++,i,i),x(S++,i,i),x(S++,e+r,e),x(S++,i+r,i)}if(o){for(let e=0;e<r;e++){let t=(e+1)%r;x(S++,m-2,h-2),x(S++,e,h-2),x(S++,t,h-2)}for(let e=0;e<r;e++){let t=(e+1)%r;x(S++,e+r,h-1),x(S++,m-1,h-1),x(S++,t+r,h-1)}}let O=[[`position`,new I(g,y,3,!0)],[`normal`,new I(_,b,3,!0)],[`uv0`,new I(v,y,2,!0)]];return new F(e,O)}function br(e,t,n,r,i,a){r||=10,i??=!0,dt(t.length>1);let o=[[0,0,0]],s=[],c=[];for(let e=0;e<r;e++){s.push([0,-e-1,-((e+1)%r)-1]);let t=e/r*2*Math.PI;c.push([Math.cos(t)*n,Math.sin(t)*n])}return xr(e,c,t,o,s,i,a)}function xr(e,t,n,r,i,a,o=B(0,0,0)){let s=t.length,c=P(n.length*s*3+(r.length*6||0)),l=P(n.length*s*3+(r?6:0)),u=[],d=[],f=0,p=0,m=x(),h=x(),g=x(),_=x(),v=x(),y=x(),b=x(),S=x(),T=x(),D=x(),O=x(),te=x(),ne=x(),re=Se();ee(T,0,1,0),j(h,n[1],n[0]),k(h,h),a?(w(S,n[0],o),k(g,S)):ee(g,0,0,1),Dr(h,g,T,T,v,g,Or),C(_,g),C(te,v);for(let e=0;e<r.length;e++)E(y,v,r[e][0]),E(S,g,r[e][2]),w(y,y,S),w(y,y,n[0]),c[f++]=y[0],c[f++]=y[1],c[f++]=y[2];l[p++]=-h[0],l[p++]=-h[1],l[p++]=-h[2];for(let e=0;e<i.length;e++)u.push(i[e][0]>0?i[e][0]:-i[e][0]-1+r.length),u.push(i[e][1]>0?i[e][1]:-i[e][1]-1+r.length),u.push(i[e][2]>0?i[e][2]:-i[e][2]-1+r.length),d.push(0),d.push(0),d.push(0);let M=r.length,N=r.length-1;for(let e=0;e<n.length;e++){let r=!1;e>0&&(C(m,h),e<n.length-1?(j(h,n[e+1],n[e]),k(h,h)):r=!0,w(D,m,h),k(D,D),w(O,n[e-1],_),we(n[e],D,re),Ce(re,Ee(O,m),S)?(j(S,S,n[e]),k(g,S),A(v,D,g),k(v,v)):Dr(D,_,te,T,v,g,Or),C(_,g),C(te,v)),a&&(w(S,n[e],o),k(ne,S));for(let i=0;i<s;i++)if(E(y,v,t[i][0]),E(S,g,t[i][1]),w(y,y,S),k(b,y),l[p++]=b[0],l[p++]=b[1],l[p++]=b[2],w(y,y,n[e]),c[f++]=y[0],c[f++]=y[1],c[f++]=y[2],!r){let e=(i+1)%s;u.push(M+i),u.push(M+s+i),u.push(M+e),u.push(M+e),u.push(M+s+i),u.push(M+s+e);for(let e=0;e<6;e++){let t=u.length-6;d.push(u[t+e]-N)}}M+=s}let ie=n[n.length-1];for(let e=0;e<r.length;e++)E(y,v,r[e][0]),E(S,g,r[e][1]),w(y,y,S),w(y,y,ie),c[f++]=y[0],c[f++]=y[1],c[f++]=y[2];let ae=p/3;l[p++]=h[0],l[p++]=h[1],l[p++]=h[2];let oe=M-s;for(let e=0;e<i.length;e++)u.push(i[e][0]>=0?M+i[e][0]:-i[e][0]-1+oe),u.push(i[e][2]>=0?M+i[e][2]:-i[e][2]-1+oe),u.push(i[e][1]>=0?M+i[e][1]:-i[e][1]-1+oe),d.push(ae),d.push(ae),d.push(ae);let se=[[`position`,new I(c,u,3,!0)],[`normal`,new I(l,d,3,!0)]];return new F(e,se)}function Sr(e,t,n,r,i){let a=M(t.length*3),o=Array(2*(t.length-1)),s=0,c=0;for(let e=0;e<t.length;e++){for(let n=0;n<3;n++)a[s++]=t[e][n];e>0&&(o[c++]=e-1,o[c++]=e)}let l=[[`position`,new I(a,o,3,!0)]];if(n?.length===t.length&&n[0].length===3){let e=P(n.length*3),r=0;for(let i=0;i<t.length;i++)for(let t=0;t<3;t++)e[r++]=n[i][t];l.push([`normal`,new I(e,o,3,!0)])}if(r&&l.push([`color`,new I(r,xe(r.length/4),4)]),i?.length===t.length){let e=yn(i,1);l.push([`timeStamps`,new I(e,o,4,!0)])}return new F(e,l,null)}function Cr(e,t,n,r,i,a=0){let o=Array(18),s=[[-n,a,i/2],[r,a,i/2],[0,t+a,i/2],[-n,a,-i/2],[r,a,-i/2],[0,t+a,-i/2]],c=[0,1,2,3,0,2,2,5,3,1,4,5,5,2,1,1,0,3,3,4,1,4,3,5];for(let e=0;e<6;e++)o[e*3]=s[e][0],o[e*3+1]=s[e][1],o[e*3+2]=s[e][2];return new F(e,[[`position`,new I(o,c,3,!0)]])}function wr(e,t){let n=e.getMutableAttribute(`position`).data;for(let e=0;e<n.length;e+=3){let r=n[e],i=n[e+1],a=n[e+2];ee($,r,i,a),O($,$,t),n[e]=$[0],n[e+1]=$[1],n[e+2]=$[2]}}function Tr(e,t=e){let n=e.attributes,r=n.get(`position`).data,i=n.get(`normal`).data;if(i){let e=t.getMutableAttribute(`normal`).data;for(let t=0;t<i.length;t+=3){let n=i[t+1];e[t+1]=-i[t+2],e[t+2]=n}}if(r){let e=t.getMutableAttribute(`position`).data;for(let t=0;t<r.length;t+=3){let n=r[t+1];e[t+1]=-r[t+2],e[t+2]=n}}}function Er(e,t,n,r,i){return Math.abs(D(t,e))>i?!1:(A(n,e,t),k(n,n),A(r,n,e),k(r,r),!0)}function Dr(e,t,n,r,i,a,o){return Er(e,t,i,a,o)||Er(e,n,i,a,o)||Er(e,r,i,a,o)}var Or=.99619469809,$=x();export{en as A,Dn as C,an as D,wn as E,Ut as F,Bt as I,Lt as L,qt as M,Kt as N,Zt as O,Gt as P,Ft as R,kn as S,En as T,Hn as _,pr as a,Pn as b,vr as c,fr as d,xr as f,Un as g,Sr as h,Cr as i,rn as j,$t as k,mr as l,wr as m,Qn as n,gr as o,Dr as p,br as r,yr as s,Tr as t,rr as u,Vn as v,Tn as w,On as x,In as y,Et as z};