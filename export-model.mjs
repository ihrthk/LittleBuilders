import {Group} from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {excavator,machine,tanker} from './src/toys.ts'
import {writeFile} from 'node:fs/promises'
globalThis.FileReader=class{
 async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}
}
const g=new Group(),arm=excavator(g)
arm.pose(1.05,-.86,.12,false)
g.scale.setScalar(.001)
g.updateMatrixWorld(true)
const bin=await new GLTFExporter().parseAsync(g,{binary:true,trs:true})
await writeFile('Excavator.glb',Buffer.from(bin))
for(let kind=0;kind<4;kind++){
 const root=new Group()
 const {frame}=kind===3?tanker(root):machine(root,kind)
 frame.children.filter(o=>o.material?.isShaderMaterial).forEach(o=>o.removeFromParent())
 root.scale.setScalar(.001)
 root.updateMatrixWorld(true)
 const data=await new GLTFExporter().parseAsync(root,{binary:true,trs:true})
 await writeFile(frame.name+'.glb',Buffer.from(data))
}
