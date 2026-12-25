const {storageTree,ordered,breakdown,rectangles}=require('../prototype/storage.js')
const assert=require('node:assert/strict')
const tree=storageTree('C:\\')
tree.add(['Small\\Old.zip',3,16,20200101,0])
tree.add(['Large\\One\\Work.ZIP',500,512,20231231,-1])
tree.add(['Large\\Two.txt',6,-1,20240503,1])
tree.add(['Empty\\',0,0,0,2])
const [large,small,empty]=ordered(tree,tree.base)
assert.equal(large.name,'Large')
assert.equal(large.count,2)
assert.equal(large.modified,20240503)
assert.equal(tree.base.size,509)
assert.equal(tree.base.review,9)
assert.equal(tree.base.allocated,-1)
assert.equal(small.allocated,16)
assert.equal(empty.count,0)
assert.equal(tree.suggestions.get(1).parent,large)
assert.equal(breakdown(tree.base).types.get('zip').size,503)
tree.key='allocated'
assert.equal(ordered(tree,tree.base)[0],small)
tree.direction=1
assert.equal(ordered(tree,tree.base)[0],empty)
for(const list of [[small,large],Array.from({length:80},(_,i)=>({size:1+i**3}))]){
 const total=list.reduce((v,n)=>v+n.size,0)
 const tiles=rectangles(list)
 assert.equal(tiles.length,list.length)
 for(const tile of tiles){
  assert.ok(Math.abs(tile.w*tile.h/10000-tile.item.size/total)<1e-9)
  assert.ok(tile.x>=0&&tile.y>=0&&tile.x+tile.w<100.001&&tile.y+tile.h<100.001)
 }
}
console.log('Storage tests passed')
