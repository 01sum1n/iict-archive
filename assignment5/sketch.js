let boundary, data;
let regions=[], hovered=-1, total;
let shapes=[];
let maps=[
  {x:24,y:143,w:425,h:565,key:'olderRate',title:'30년 이상',low:'#f9ece9',high:'#a52b28'},
  {x:459,y:143,w:425,h:565,key:'youngerRate',title:'15년 미만',low:'#edf4e9',high:'#246b43'}
];

function preload() {
  boundary=loadJSON('data/districts.json');
  data=loadJSON('data/ages.json');
}

function setup() {
  createCanvas(1320,840);
  textFont('sans-serif');
  regions=[];
  for(let row of data.districts)regions.push(summary(row));
  total=summary({name:'대구광역시',counts:data.publishedTotals});
  fitMap();
}

// JSON의 연령별 동수를 더해 두 비율을 계산한다.
function summary(row) {
  let count=0;
  for(let number of row.counts)count+=number;
  let older=row.counts[5]+row.counts[6];
  let younger=row.counts[0]+row.counts[1];
  return {code:row.code,name:row.name,counts:row.counts,total:count,older:older,younger:younger,olderRate:older/count*100,youngerRate:younger/count*100};
}

function draw() {
  background('#fafaf7');
  hovered=-1;
  for(let map of maps) {
    if(mouseX<map.x||mouseX>map.x+map.w||mouseY<map.y||mouseY>map.y+map.h)continue;
    let point=unproject(mouseX,mouseY,map);
    for(let i=0;i<shapes.length;i++) {
      if(inGeometry(point[0],point[1],shapes[i].geometry)) {hovered=i;break;}
    }
  }
  label('대구 건축물 연령',32,32,27,'#242d2a');
  label('2023',32,77,13,'#777d75');
  for(let map of maps) {
    label(map.title,map.x+map.w/2,113,17,map.high,CENTER);
    drawMap(map);
    drawLegend(map);
  }
  drawDetail(hovered<0?total:findRegion(shapes[hovered].code));
  label('자료: 대구광역시(2024), AURI·국토교통부(2025), 『지역 녹색건축물 조성계획 수립 매뉴얼』 p.40',32,804,10,'#899087');
}

function drawMap(map) {
  for(let item of shapes) {
    let region=findRegion(item.code);
    fill(rateColor(region[map.key],map));
    stroke('#fafaf7');strokeWeight(1.3);
    for(let rings of polygons(item.geometry)) {
      drawPolygon(screenRings(rings,map));
    }
  }
  // 선택한 지역의 테두리는 마지막에 그린다.
  if(hovered>=0) {
    noFill();stroke('#1d2420');strokeWeight(2.1);strokeJoin(ROUND);
    for(let rings of polygons(shapes[hovered].geometry)) {
      drawPolygon(screenRings(rings,map));
    }
  }
  for(let item of shapes) {
    let point=project(item.labelPoint,map);
    noStroke();fill('#243029');textAlign(CENTER,CENTER);textSize(item.labelSize);
    text(item.name,point[0],point[1]);
  }
}

function drawDetail(region) {
  let x=931;
  stroke('#d8ddd6');strokeWeight(1);line(906,113,906,757);
  label(region.name,x,133,26,'#273b30');
  label('집계 건축물 '+region.total.toLocaleString()+'동',x,181,13,'#737c70');
  label('30년 이상',x,231,13,'#9c4943');
  label('15년 미만',x+178,231,13,'#4d7753');
  label(region.olderRate.toFixed(1)+'%',x,263,35,'#a52b28');
  label(region.youngerRate.toFixed(1)+'%',x+178,263,35,'#246b43');
  label(region.older.toLocaleString()+'동',x,315,14,'#7a514b');
  label(region.younger.toLocaleString()+'동',x+178,315,14,'#537351');
  stroke('#d8ddd6');strokeWeight(1);line(x,367,1284,367);
  label('사용승인 경과기간',x,397,13,'#59665a');
  label('동수',1284,397,12,'#7b8575',RIGHT);
  for(let i=0;i<7;i++) {
    let y=448+i*39;
    label(data.ageLabels[i],x,y,12,'#5c6859');
    noStroke();fill('#e9ebe5');rect(x+122,y+1,133,11);
    fill(i>=5?'#b05b50':i<2?'#598e65':'#afb6a9');
    rect(x+122,y+1,133*region.counts[i]/region.total,11);
    label(region.counts[i].toLocaleString(),1284,y,12,'#364532',RIGHT);
  }
}

function drawLegend(map) {
  let x=map.x+70,y=746,w=map.w-140;
  for(let i=0;i<w;i++) {
    noStroke();fill(rateColor(i/(w-1)*100,map));rect(x+i,y,1.1,11);
  }
  for(let n=0;n<=100;n+=25)label(n+'%',x+w*n/100,y+21,10,'#7e8876',CENTER);
}

function rateColor(value,map) {
  return lerpColor(color(map.low),color(map.high),constrain(value/100,0,1));
}

function findRegion(code) {
  for(let region of regions) {
    if(region.code===code)return region;
  }
}

function screenRings(rings,map) {
  let result=[];
  for(let ring of rings) {
    let points=[];
    for(let point of ring)points.push(project(point,map));
    result.push(points);
  }
  return result;
}

function label(value,x,y,size,shade,align=LEFT) {
  noStroke();fill(shade);textSize(size);textAlign(align,TOP);text(value,x,y);
}

function polygons(geometry) {
  return geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
}

// 지도의 좌표를 화면 크기에 맞춘다.
function fitMap() {
  let points=[];
  for(let feature of boundary.features) {
    for(let polygon of polygons(feature.geometry)) {
      for(let ring of polygon) {
        for(let point of ring)points.push(point);
      }
    }
  }
  let cos=Math.cos(36*Math.PI/180);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(let point of points) {
    minX=Math.min(minX,point[0]*cos);
    maxX=Math.max(maxX,point[0]*cos);
    minY=Math.min(minY,point[1]);
    maxY=Math.max(maxY,point[1]);
  }
  for(let map of maps) {
    map.view={cos:cos,cx:(minX+maxX)/2,cy:(minY+maxY)/2,scale:Math.min((map.w-35)/(maxX-minX),(map.h-24)/(maxY-minY))};
  }
  shapes=[];
  for(let feature of boundary.features) {
    let info=feature.properties;
    shapes.push({code:info.SIG_CD,name:info.SIG_KOR_NM,geometry:feature.geometry,labelPoint:info.labelPosition,labelSize:info.labelSize});
  }
}

function project(point,map) {
  let view=map.view;
  return [map.x+map.w/2+(point[0]*view.cos-view.cx)*view.scale,map.y+map.h/2-(point[1]-view.cy)*view.scale];
}

function unproject(x,y,map) {
  let view=map.view;
  return [((x-map.x-map.w/2)/view.scale+view.cx)/view.cos,view.cy-(y-map.y-map.h/2)/view.scale];
}

function drawPolygon(rings) {
  beginShape();for(let point of rings[0])vertex(point[0],point[1]);
  for(let ring of rings.slice(1)) {
    beginContour();for(let point of ring)vertex(point[0],point[1]);endContour();
  }
  endShape(CLOSE);
}

// 마우스가 지역 경계 안에 있는지 판정한다.
function inRing(x,y,ring) {
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    let a=ring[i],b=ring[j];
    if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
}

function inGeometry(x,y,geometry) {
  for(let polygon of polygons(geometry)) {
    if(!inRing(x,y,polygon[0]))continue;
    let inHole=false;
    for(let i=1;i<polygon.length;i++) {
      if(inRing(x,y,polygon[i]))inHole=true;
    }
    if(!inHole)return true;
  }
  return false;
}
