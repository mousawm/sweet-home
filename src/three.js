// Sweet Home — only the parts of three.js the 3D scene uses. Importing all of three.js (`import * as THREE`) put
// the whole library (about 670 KB) in the card; with these names the bundler leaves the rest out. A three.js class
// newly used in scene.js (as T.Something) must be added here. Built as a file of its own (dist/sweet-home-three.js), which the
// card downloads while its page is already on screen; scene.js gets it as `T`.
import {
  ACESFilmicToneMapping, AdditiveBlending, AlwaysStencilFunc, BackSide, Box3, BoxGeometry, BufferAttribute,
  BufferGeometry, CanvasTexture, CircleGeometry, Clock, Color, ConeGeometry, CylinderGeometry, DataTexture, DirectionalLight,
  DoubleSide, EqualStencilFunc, ExtrudeGeometry, Float32BufferAttribute, FrontSide, Group, HemisphereLight, InstancedMesh, KeepStencilOp, LatheGeometry, Matrix4, OctahedronGeometry,
  FloatType, Line, LineBasicMaterial, LineDashedMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NearestFilter, PCFSoftShadowMap, Path, PerspectiveCamera, Plane, PlaneGeometry, PointLight, Points, PointsMaterial, RGBAFormat, Raycaster,
  RepeatWrapping, ReplaceStencilOp, RingGeometry, SRGBColorSpace, Scene, ShaderMaterial, ShadowMaterial, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const THREE_LIB = {
  GLTFLoader,
  ACESFilmicToneMapping, AdditiveBlending, AlwaysStencilFunc, BackSide, Box3, BoxGeometry, BufferAttribute,
  BufferGeometry, CanvasTexture, CircleGeometry, Clock, Color, ConeGeometry, CylinderGeometry, DataTexture, DirectionalLight,
  DoubleSide, EqualStencilFunc, ExtrudeGeometry, Float32BufferAttribute, FrontSide, Group, HemisphereLight, InstancedMesh, KeepStencilOp, LatheGeometry, Matrix4, OctahedronGeometry,
  FloatType, Line, LineBasicMaterial, LineDashedMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NearestFilter, PCFSoftShadowMap, Path, PerspectiveCamera, Plane, PlaneGeometry, PointLight, Points, PointsMaterial, RGBAFormat, Raycaster,
  RepeatWrapping, ReplaceStencilOp, RingGeometry, SRGBColorSpace, Scene, ShaderMaterial, ShadowMaterial, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer,
};
