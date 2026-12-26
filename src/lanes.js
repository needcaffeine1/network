// Metres, north is negative z. Same footprint in the paper set, map and walker.
export const blocks=[-1,1].flatMap(side=>[[-2.25,1.14],[3.98,7.36]].map(([top,bottom])=>({
 side,top,bottom,x:side*11.35,z:(top+bottom)/2,width:3.3,depth:bottom-top
})))
export const planters=[-.38,5.64]
export const south=13.64, edge=19.1
export const fronts=[[-edge,-7.65,-5.55],[-7.65,.45,-4.12],[.45,13.05,-6.82],[13.05,edge,-6.4]]
export const lanes=[
 [[-15.2,10],[-15.2,-3.72],[-8.64,-3.72],[-8.64,-1.73],[2.65,-1.73],[2.65,-3.72],[15.3,-3.72],[15.3,10],[-15.2,10]],
 [[-15.2,2.56],[-6.14,2.56]], [[8.51,2.56],[15.3,2.56]],
 [[-8.64,-1.73],[-8.64,10]],[[8.51,-3.72],[8.51,10]],
 [[-6.14,1.65],[-6.14,10]],[[-3.25,-1.73],[-3.25,5.82],[-4,7.35],[-4,10]],
 [[4.68,5.42],[4.68,10]]
]
export function district(x,z){
 if(z<5.05&&z>.4&&Math.abs(x+6.14)<1.12)return 'Rose garden'
 if(z< -2.25&&Math.abs(x)<13.4||z<0&&Math.abs(x)<9.7)return 'Clock lane'
 if(z>1.14&&z<3.98&&Math.abs(x)>8&&Math.abs(x)<13.43)return x<0?'West passage':'East passage'
 return x< -9.7?'West lane':x>9.7?'East lane':'Square'
}
