let buildingR;
let buildingG;
let buildingB;
let darkR;
let darkG;
let darkB;

let firstOrder;
let secondOrder;
let thirdOrder;
let orderMode;
let roofType;

let firstWindow;
let secondWindow;
let thirdWindow;

let columnCount;
let columnGap;
let columnX1;
let columnX2;
let columnX3;
let columnX4;
let columnX5;
let bayX1;
let bayX2;
let bayX3;
let bayX4;
let openingWidth;
let doorWidth;
let doorX;
let buildingLeft;
let buildingRight;
let buildingWidth;

let firstFluting;
let secondFluting;
let thirdFluting;

function setup() {
  createCanvas(960,720);

  buildingR = random(210,240);
  buildingG = random(207,236);
  buildingB = random(195,230);
  darkR = buildingR-40;
  darkG = buildingG-40;
  darkB = buildingB-40;

  orderMode = int(random(0,4));
  roofType = int(random(0,3));

  if (orderMode == 0) {
    firstOrder = 0;
    secondOrder = 1;
    thirdOrder = 2;
  }

  if (orderMode == 1) {
    firstOrder = 2;
    secondOrder = 1;
    thirdOrder = 0;
  }

  if (orderMode == 2) {
    firstOrder = int(random(0,3));
    secondOrder = firstOrder;
    thirdOrder = firstOrder;
  }

  if (orderMode == 3) {
    firstOrder = int(random(0,3));
    secondOrder = int(random(0,3));
    thirdOrder = int(random(0,3));
  }

  firstWindow = int(random(0,2));
  secondWindow = int(random(0,2));
  thirdWindow = int(random(0,3));

  firstFluting = int(random(0,3))*2+3;
  secondFluting = int(random(0,3))*2+3;
  thirdFluting = int(random(0,3))*2+3;

  columnCount = int(random(3,6));
  columnGap = random(112,136);
  openingWidth = columnGap*0.52;
  doorWidth = columnGap*0.58;

  if (columnCount == 3) {
    columnX1 = 480-columnGap;
    columnX2 = 480;
    columnX3 = 480+columnGap;
    columnX4 = -200;
    columnX5 = -300;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = -200;
    bayX4 = -300;
    doorX = bayX1;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX3+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }

  if (columnCount == 4) {
    columnX1 = 480-columnGap*1.5;
    columnX2 = 480-columnGap*0.5;
    columnX3 = 480+columnGap*0.5;
    columnX4 = 480+columnGap*1.5;
    columnX5 = -200;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = (columnX3+columnX4)/2;
    bayX4 = -200;
    doorX = bayX2;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX4+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }

  if (columnCount == 5) {
    columnX1 = 480-columnGap*2;
    columnX2 = 480-columnGap;
    columnX3 = 480;
    columnX4 = 480+columnGap;
    columnX5 = 480+columnGap*2;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = (columnX3+columnX4)/2;
    bayX4 = (columnX4+columnX5)/2;
    doorX = bayX2;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX5+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }
}





function draw() {
  background(30,31,31);

  
  
  // 1. 배경 & 바닥
  noStroke();
  fill(39,40,39);
  rect(0,630,960,90);
  fill(18,19,19);
  quad(110,720,850,720,770,630,190,630);
  fill(255,255,245,18);
  quad(250,720,710,720,650,630,310,630);


  
  // 2. 건물 폭 & 지붕
  noStroke();
  fill(buildingR,buildingG,buildingB);
  rect(buildingLeft,92,buildingWidth,538);

  if (roofType == 0) {
    triangle(buildingLeft-23,92,480,24,buildingRight+23,92);
  }

  if (roofType == 1) {
    arc(480,92,buildingWidth+46,140,PI,TWO_PI,CHORD);
  }

  if (roofType == 2) {
    rect(buildingLeft-23,66,buildingWidth+46,26);
    rect(480-buildingWidth*0.32,46,buildingWidth*0.64,20);
    rect(480-buildingWidth*0.18,28,buildingWidth*0.36,18);
  }

  fill(darkR,darkG,darkB);
  rect(buildingLeft-23,84,buildingWidth+46,12);
  rect(buildingLeft-10,96,buildingWidth+20,8);
  rect(buildingLeft-17,620,buildingWidth+34,14);
  rect(buildingLeft-33,634,buildingWidth+66,16);


  
  // 3. 층 나누는 수평 띠
  fill(darkR,darkG,darkB);
  rect(buildingLeft-13,224,buildingWidth+26,12);
  rect(buildingLeft,238,buildingWidth,5);
  rect(buildingLeft-13,406,buildingWidth+26,12);
  rect(buildingLeft,420,buildingWidth,5);
  rect(buildingLeft-13,588,buildingWidth+26,12);
  rect(buildingLeft,602,buildingWidth,5);

  fill(buildingR+8,buildingG+8,buildingB+8);
  rect(buildingLeft+13,108,buildingWidth-26,112);
  rect(buildingLeft+13,246,buildingWidth-26,156);
  rect(buildingLeft+13,428,buildingWidth-26,156);


  
  // 4. 3층 창문
  fill(49,53,52);
  stroke(darkR,darkG,darkB);
  strokeWeight(5);

  if (thirdWindow == 0) {
    rect(bayX1-openingWidth/2,137,openingWidth,65);
    rect(bayX2-openingWidth/2,137,openingWidth,65);
    rect(bayX3-openingWidth/2,137,openingWidth,65);
    rect(bayX4-openingWidth/2,137,openingWidth,65);
  }

  if (thirdWindow == 1) {
    rect(bayX1-openingWidth/2,157,openingWidth,45);
    arc(bayX1,157,openingWidth,54,PI,TWO_PI,CHORD);
    rect(bayX2-openingWidth/2,157,openingWidth,45);
    arc(bayX2,157,openingWidth,54,PI,TWO_PI,CHORD);
    rect(bayX3-openingWidth/2,157,openingWidth,45);
    arc(bayX3,157,openingWidth,54,PI,TWO_PI,CHORD);
    rect(bayX4-openingWidth/2,157,openingWidth,45);
    arc(bayX4,157,openingWidth,54,PI,TWO_PI,CHORD);
  }

  if (thirdWindow == 2) {
    ellipse(bayX1,169,openingWidth*0.82,openingWidth*0.82);
    ellipse(bayX2,169,openingWidth*0.82,openingWidth*0.82);
    ellipse(bayX3,169,openingWidth*0.82,openingWidth*0.82);
    ellipse(bayX4,169,openingWidth*0.82,openingWidth*0.82);
  }


  
  // 5. 2층 창문
  fill(46,50,49);

  if (secondWindow == 0) {
    rect(bayX1-openingWidth/2,286,openingWidth,94);
    rect(bayX2-openingWidth/2,286,openingWidth,94);
    rect(bayX3-openingWidth/2,286,openingWidth,94);
    rect(bayX4-openingWidth/2,286,openingWidth,94);
  }

  if (secondWindow == 1) {
    rect(bayX1-openingWidth/2,316,openingWidth,64);
    arc(bayX1,316,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX2-openingWidth/2,316,openingWidth,64);
    arc(bayX2,316,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX3-openingWidth/2,316,openingWidth,64);
    arc(bayX3,316,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX4-openingWidth/2,316,openingWidth,64);
    arc(bayX4,316,openingWidth,62,PI,TWO_PI,CHORD);
  }

  // 6. 1층 창문 & 출입구
  fill(43,47,46);

  if (firstWindow == 0) {
    rect(bayX1-openingWidth/2,478,openingWidth,88);
    rect(bayX2-openingWidth/2,478,openingWidth,88);
    rect(bayX3-openingWidth/2,478,openingWidth,88);
    rect(bayX4-openingWidth/2,478,openingWidth,88);
  }

  if (firstWindow == 1) {
    rect(bayX1-openingWidth/2,508,openingWidth,58);
    arc(bayX1,508,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX2-openingWidth/2,508,openingWidth,58);
    arc(bayX2,508,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX3-openingWidth/2,508,openingWidth,58);
    arc(bayX3,508,openingWidth,62,PI,TWO_PI,CHORD);
    rect(bayX4-openingWidth/2,508,openingWidth,58);
    arc(bayX4,508,openingWidth,62,PI,TWO_PI,CHORD);
  }

  rect(doorX-doorWidth/2,488,doorWidth,92);
  arc(doorX,488,doorWidth,76,PI,TWO_PI,CHORD);
  stroke(buildingR,buildingG,buildingB);
  strokeWeight(3);
  line(doorX,438,doorX,580);
  noStroke();
  

  // 7. 기둥 몸통 & 받침
  fill(darkR,darkG,darkB);
  rect(columnX1-23,207,46,13);
  rect(columnX2-23,207,46,13);
  rect(columnX3-23,207,46,13);
  rect(columnX4-23,207,46,13);
  rect(columnX5-23,207,46,13);
  rect(columnX1-23,389,46,13);
  rect(columnX2-23,389,46,13);
  rect(columnX3-23,389,46,13);
  rect(columnX4-23,389,46,13);
  rect(columnX5-23,389,46,13);
  rect(columnX1-25,571,50,13);
  rect(columnX2-25,571,50,13);
  rect(columnX3-25,571,50,13);
  rect(columnX4-25,571,50,13);
  rect(columnX5-25,571,50,13);

  fill(buildingR-7,buildingG-7,buildingB-7);
  quad(columnX1-15,128,columnX1+15,128,columnX1+19,207,columnX1-19,207);
  quad(columnX2-15,128,columnX2+15,128,columnX2+19,207,columnX2-19,207);
  quad(columnX3-15,128,columnX3+15,128,columnX3+19,207,columnX3-19,207);
  quad(columnX4-15,128,columnX4+15,128,columnX4+19,207,columnX4-19,207);
  quad(columnX5-15,128,columnX5+15,128,columnX5+19,207,columnX5-19,207);

  quad(columnX1-16,304,columnX1+16,304,columnX1+20,389,columnX1-20,389);
  quad(columnX2-16,304,columnX2+16,304,columnX2+20,389,columnX2-20,389);
  quad(columnX3-16,304,columnX3+16,304,columnX3+20,389,columnX3-20,389);
  quad(columnX4-16,304,columnX4+16,304,columnX4+20,389,columnX4-20,389);
  quad(columnX5-16,304,columnX5+16,304,columnX5+20,389,columnX5-20,389);

  quad(columnX1-17,474,columnX1+17,474,columnX1+21,571,columnX1-21,571);
  quad(columnX2-17,474,columnX2+17,474,columnX2+21,571,columnX2-21,571);
  quad(columnX3-17,474,columnX3+17,474,columnX3+21,571,columnX3-21,571);
  quad(columnX4-17,474,columnX4+17,474,columnX4+21,571,columnX4-21,571);
  quad(columnX5-17,474,columnX5+17,474,columnX5+21,571,columnX5-21,571);

  // 8. 3층 기둥 플루팅
  stroke(darkR,darkG,darkB,170);
  strokeWeight(1.5);
  line(columnX1,132,columnX1,202);
  line(columnX2,132,columnX2,202);
  line(columnX3,132,columnX3,202);
  line(columnX4,132,columnX4,202);
  line(columnX5,132,columnX5,202);

  if (thirdFluting >= 3) {
    line(columnX1-6,132,columnX1-7,202);
    line(columnX1+6,132,columnX1+7,202);
    line(columnX2-6,132,columnX2-7,202);
    line(columnX2+6,132,columnX2+7,202);
    line(columnX3-6,132,columnX3-7,202);
    line(columnX3+6,132,columnX3+7,202);
    line(columnX4-6,132,columnX4-7,202);
    line(columnX4+6,132,columnX4+7,202);
    line(columnX5-6,132,columnX5-7,202);
    line(columnX5+6,132,columnX5+7,202);
  }

  if (thirdFluting >= 5) {
    line(columnX1-11,132,columnX1-13,202);
    line(columnX1+11,132,columnX1+13,202);
    line(columnX2-11,132,columnX2-13,202);
    line(columnX2+11,132,columnX2+13,202);
    line(columnX3-11,132,columnX3-13,202);
    line(columnX3+11,132,columnX3+13,202);
    line(columnX4-11,132,columnX4-13,202);
    line(columnX4+11,132,columnX4+13,202);
    line(columnX5-11,132,columnX5-13,202);
    line(columnX5+11,132,columnX5+13,202);
  }

  if (thirdFluting >= 7) {
    line(columnX1-15,134,columnX1-17,202);
    line(columnX1+15,134,columnX1+17,202);
    line(columnX2-15,134,columnX2-17,202);
    line(columnX2+15,134,columnX2+17,202);
    line(columnX3-15,134,columnX3-17,202);
    line(columnX3+15,134,columnX3+17,202);
    line(columnX4-15,134,columnX4-17,202);
    line(columnX4+15,134,columnX4+17,202);
    line(columnX5-15,134,columnX5-17,202);
    line(columnX5+15,134,columnX5+17,202);
  }

  // 9. 2층 기둥 플루팅
  line(columnX1,308,columnX1,384);
  line(columnX2,308,columnX2,384);
  line(columnX3,308,columnX3,384);
  line(columnX4,308,columnX4,384);
  line(columnX5,308,columnX5,384);

  if (secondFluting >= 3) {
    line(columnX1-6,308,columnX1-7,384);
    line(columnX1+6,308,columnX1+7,384);
    line(columnX2-6,308,columnX2-7,384);
    line(columnX2+6,308,columnX2+7,384);
    line(columnX3-6,308,columnX3-7,384);
    line(columnX3+6,308,columnX3+7,384);
    line(columnX4-6,308,columnX4-7,384);
    line(columnX4+6,308,columnX4+7,384);
    line(columnX5-6,308,columnX5-7,384);
    line(columnX5+6,308,columnX5+7,384);
  }

  if (secondFluting >= 5) {
    line(columnX1-11,308,columnX1-13,384);
    line(columnX1+11,308,columnX1+13,384);
    line(columnX2-11,308,columnX2-13,384);
    line(columnX2+11,308,columnX2+13,384);
    line(columnX3-11,308,columnX3-13,384);
    line(columnX3+11,308,columnX3+13,384);
    line(columnX4-11,308,columnX4-13,384);
    line(columnX4+11,308,columnX4+13,384);
    line(columnX5-11,308,columnX5-13,384);
    line(columnX5+11,308,columnX5+13,384);
  }

  if (secondFluting >= 7) {
    line(columnX1-15,310,columnX1-17,384);
    line(columnX1+15,310,columnX1+17,384);
    line(columnX2-15,310,columnX2-17,384);
    line(columnX2+15,310,columnX2+17,384);
    line(columnX3-15,310,columnX3-17,384);
    line(columnX3+15,310,columnX3+17,384);
    line(columnX4-15,310,columnX4-17,384);
    line(columnX4+15,310,columnX4+17,384);
    line(columnX5-15,310,columnX5-17,384);
    line(columnX5+15,310,columnX5+17,384);
  }

  // 10. 1층 기둥 플루팅
  line(columnX1,478,columnX1,566);
  line(columnX2,478,columnX2,566);
  line(columnX3,478,columnX3,566);
  line(columnX4,478,columnX4,566);
  line(columnX5,478,columnX5,566);

  if (firstFluting >= 3) {
    line(columnX1-6,478,columnX1-7,566);
    line(columnX1+6,478,columnX1+7,566);
    line(columnX2-6,478,columnX2-7,566);
    line(columnX2+6,478,columnX2+7,566);
    line(columnX3-6,478,columnX3-7,566);
    line(columnX3+6,478,columnX3+7,566);
    line(columnX4-6,478,columnX4-7,566);
    line(columnX4+6,478,columnX4+7,566);
    line(columnX5-6,478,columnX5-7,566);
    line(columnX5+6,478,columnX5+7,566);
  }

  if (firstFluting >= 5) {
    line(columnX1-11,478,columnX1-13,566);
    line(columnX1+11,478,columnX1+13,566);
    line(columnX2-11,478,columnX2-13,566);
    line(columnX2+11,478,columnX2+13,566);
    line(columnX3-11,478,columnX3-13,566);
    line(columnX3+11,478,columnX3+13,566);
    line(columnX4-11,478,columnX4-13,566);
    line(columnX4+11,478,columnX4+13,566);
    line(columnX5-11,478,columnX5-13,566);
    line(columnX5+11,478,columnX5+13,566);
  }

  if (firstFluting >= 7) {
    line(columnX1-15,480,columnX1-17,566);
    line(columnX1+15,480,columnX1+17,566);
    line(columnX2-15,480,columnX2-17,566);
    line(columnX2+15,480,columnX2+17,566);
    line(columnX3-15,480,columnX3-17,566);
    line(columnX3+15,480,columnX3+17,566);
    line(columnX4-15,480,columnX4-17,566);
    line(columnX4+15,480,columnX4+17,566);
    line(columnX5-15,480,columnX5-17,566);
    line(columnX5+15,480,columnX5+17,566);
  }

  noStroke();

  // 11. doric 주두
  if (thirdOrder == 0) {
    fill(darkR,darkG,darkB);
    rect(columnX1-25,116,50,8);
    rect(columnX2-25,116,50,8);
    rect(columnX3-25,116,50,8);
    rect(columnX4-25,116,50,8);
    rect(columnX5-25,116,50,8);
    rect(columnX1-20,124,40,6);
    rect(columnX2-20,124,40,6);
    rect(columnX3-20,124,40,6);
    rect(columnX4-20,124,40,6);
    rect(columnX5-20,124,40,6);
  }

  if (secondOrder == 0) {
    fill(darkR,darkG,darkB);
    rect(columnX1-26,290,52,8);
    rect(columnX2-26,290,52,8);
    rect(columnX3-26,290,52,8);
    rect(columnX4-26,290,52,8);
    rect(columnX5-26,290,52,8);
    rect(columnX1-21,298,42,8);
    rect(columnX2-21,298,42,8);
    rect(columnX3-21,298,42,8);
    rect(columnX4-21,298,42,8);
    rect(columnX5-21,298,42,8);
  }

  if (firstOrder == 0) {
    fill(darkR,darkG,darkB);
    rect(columnX1-28,458,56,9);
    rect(columnX2-28,458,56,9);
    rect(columnX3-28,458,56,9);
    rect(columnX4-28,458,56,9);
    rect(columnX5-28,458,56,9);
    rect(columnX1-22,467,44,9);
    rect(columnX2-22,467,44,9);
    rect(columnX3-22,467,44,9);
    rect(columnX4-22,467,44,9);
    rect(columnX5-22,467,44,9);
  }

  // 12. ionic 주두
  fill(darkR,darkG,darkB);

  if (thirdOrder == 1) {
    rect(columnX1-28,113,56,7);
    rect(columnX2-28,113,56,7);
    rect(columnX3-28,113,56,7);
    rect(columnX4-28,113,56,7);
    rect(columnX5-28,113,56,7);
    ellipse(columnX1-16,124,17,17);
    ellipse(columnX1+16,124,17,17);
    ellipse(columnX2-16,124,17,17);
    ellipse(columnX2+16,124,17,17);
    ellipse(columnX3-16,124,17,17);
    ellipse(columnX3+16,124,17,17);
    ellipse(columnX4-16,124,17,17);
    ellipse(columnX4+16,124,17,17);
    ellipse(columnX5-16,124,17,17);
    ellipse(columnX5+16,124,17,17);
  }

  if (secondOrder == 1) {
    rect(columnX1-29,286,58,8);
    rect(columnX2-29,286,58,8);
    rect(columnX3-29,286,58,8);
    rect(columnX4-29,286,58,8);
    rect(columnX5-29,286,58,8);
    ellipse(columnX1-17,299,18,18);
    ellipse(columnX1+17,299,18,18);
    ellipse(columnX2-17,299,18,18);
    ellipse(columnX2+17,299,18,18);
    ellipse(columnX3-17,299,18,18);
    ellipse(columnX3+17,299,18,18);
    ellipse(columnX4-17,299,18,18);
    ellipse(columnX4+17,299,18,18);
    ellipse(columnX5-17,299,18,18);
    ellipse(columnX5+17,299,18,18);
  }

  if (firstOrder == 1) {
    rect(columnX1-31,454,62,8);
    rect(columnX2-31,454,62,8);
    rect(columnX3-31,454,62,8);
    rect(columnX4-31,454,62,8);
    rect(columnX5-31,454,62,8);
    ellipse(columnX1-18,468,20,20);
    ellipse(columnX1+18,468,20,20);
    ellipse(columnX2-18,468,20,20);
    ellipse(columnX2+18,468,20,20);
    ellipse(columnX3-18,468,20,20);
    ellipse(columnX3+18,468,20,20);
    ellipse(columnX4-18,468,20,20);
    ellipse(columnX4+18,468,20,20);
    ellipse(columnX5-18,468,20,20);
    ellipse(columnX5+18,468,20,20);
  }

  // 13. corinthian 주두
  if (thirdOrder == 2) {
    fill(darkR,darkG,darkB);
    rect(columnX1-29,111,58,7);
    rect(columnX2-29,111,58,7);
    rect(columnX3-29,111,58,7);
    rect(columnX4-29,111,58,7);
    rect(columnX5-29,111,58,7);
    triangle(columnX1-24,118,columnX1,132,columnX1+24,118);
    triangle(columnX2-24,118,columnX2,132,columnX2+24,118);
    triangle(columnX3-24,118,columnX3,132,columnX3+24,118);
    triangle(columnX4-24,118,columnX4,132,columnX4+24,118);
    triangle(columnX5-24,118,columnX5,132,columnX5+24,118);
    fill(buildingR,buildingG,buildingB);
    ellipse(columnX1-12,122,11,18);
    ellipse(columnX1,119,11,20);
    ellipse(columnX1+12,122,11,18);
    ellipse(columnX2-12,122,11,18);
    ellipse(columnX2,119,11,20);
    ellipse(columnX2+12,122,11,18);
    ellipse(columnX3-12,122,11,18);
    ellipse(columnX3,119,11,20);
    ellipse(columnX3+12,122,11,18);
    ellipse(columnX4-12,122,11,18);
    ellipse(columnX4,119,11,20);
    ellipse(columnX4+12,122,11,18);
    ellipse(columnX5-12,122,11,18);
    ellipse(columnX5,119,11,20);
    ellipse(columnX5+12,122,11,18);
  }

  if (secondOrder == 2) {
    fill(darkR,darkG,darkB);
    rect(columnX1-30,283,60,8);
    rect(columnX2-30,283,60,8);
    rect(columnX3-30,283,60,8);
    rect(columnX4-30,283,60,8);
    rect(columnX5-30,283,60,8);
    triangle(columnX1-25,291,columnX1,308,columnX1+25,291);
    triangle(columnX2-25,291,columnX2,308,columnX2+25,291);
    triangle(columnX3-25,291,columnX3,308,columnX3+25,291);
    triangle(columnX4-25,291,columnX4,308,columnX4+25,291);
    triangle(columnX5-25,291,columnX5,308,columnX5+25,291);
    fill(buildingR,buildingG,buildingB);
    ellipse(columnX1-13,296,12,20);
    ellipse(columnX1,293,12,22);
    ellipse(columnX1+13,296,12,20);
    ellipse(columnX2-13,296,12,20);
    ellipse(columnX2,293,12,22);
    ellipse(columnX2+13,296,12,20);
    ellipse(columnX3-13,296,12,20);
    ellipse(columnX3,293,12,22);
    ellipse(columnX3+13,296,12,20);
    ellipse(columnX4-13,296,12,20);
    ellipse(columnX4,293,12,22);
    ellipse(columnX4+13,296,12,20);
    ellipse(columnX5-13,296,12,20);
    ellipse(columnX5,293,12,22);
    ellipse(columnX5+13,296,12,20);
  }

  if (firstOrder == 2) {
    fill(darkR,darkG,darkB);
    rect(columnX1-32,450,64,9);
    rect(columnX2-32,450,64,9);
    rect(columnX3-32,450,64,9);
    rect(columnX4-32,450,64,9);
    rect(columnX5-32,450,64,9);
    triangle(columnX1-27,459,columnX1,478,columnX1+27,459);
    triangle(columnX2-27,459,columnX2,478,columnX2+27,459);
    triangle(columnX3-27,459,columnX3,478,columnX3+27,459);
    triangle(columnX4-27,459,columnX4,478,columnX4+27,459);
    triangle(columnX5-27,459,columnX5,478,columnX5+27,459);
    fill(buildingR,buildingG,buildingB);
    ellipse(columnX1-14,464,13,22);
    ellipse(columnX1,461,13,24);
    ellipse(columnX1+14,464,13,22);
    ellipse(columnX2-14,464,13,22);
    ellipse(columnX2,461,13,24);
    ellipse(columnX2+14,464,13,22);
    ellipse(columnX3-14,464,13,22);
    ellipse(columnX3,461,13,24);
    ellipse(columnX3+14,464,13,22);
    ellipse(columnX4-14,464,13,22);
    ellipse(columnX4,461,13,24);
    ellipse(columnX4+14,464,13,22);
    ellipse(columnX5-14,464,13,22);
    ellipse(columnX5,461,13,24);
    ellipse(columnX5+14,464,13,22);
  }

  // 14. 계단 & 전면부
  fill(darkR,darkG,darkB);
  rect(480-buildingWidth*0.2,607,buildingWidth*0.4,13);
  rect(480-buildingWidth*0.23,620,buildingWidth*0.46,14);
  fill(buildingR,buildingG,buildingB);
  rect(480-buildingWidth*0.26,634,buildingWidth*0.52,12);
  fill(darkR,darkG,darkB);
  rect(480-buildingWidth*0.29,646,buildingWidth*0.58,10);
}

function mousePressed() {
  buildingR = random(210,240);
  buildingG = random(207,236);
  buildingB = random(195,230);
  darkR = buildingR-42;
  darkG = buildingG-44;
  darkB = buildingB-46;

  orderMode = int(random(0,4));
  roofType = int(random(0,3));

  if (orderMode == 0) {
    firstOrder = 0;
    secondOrder = 1;
    thirdOrder = 2;
  }

  if (orderMode == 1) {
    firstOrder = 2;
    secondOrder = 1;
    thirdOrder = 0;
  }

  if (orderMode == 2) {
    firstOrder = int(random(0,3));
    secondOrder = firstOrder;
    thirdOrder = firstOrder;
  }

  if (orderMode == 3) {
    firstOrder = int(random(0,3));
    secondOrder = int(random(0,3));
    thirdOrder = int(random(0,3));
  }

  firstWindow = int(random(0,2));
  secondWindow = int(random(0,2));
  thirdWindow = int(random(0,3));

  firstFluting = int(random(0,3))*2+3;
  secondFluting = int(random(0,3))*2+3;
  thirdFluting = int(random(0,3))*2+3;

  columnCount = int(random(3,6));
  columnGap = random(112,136);
  openingWidth = columnGap*0.52;
  doorWidth = columnGap*0.58;

  if (columnCount == 3) {
    columnX1 = 480-columnGap;
    columnX2 = 480;
    columnX3 = 480+columnGap;
    columnX4 = -200;
    columnX5 = -300;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = -200;
    bayX4 = -300;
    doorX = bayX1;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX3+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }

  if (columnCount == 4) {
    columnX1 = 480-columnGap*1.5;
    columnX2 = 480-columnGap*0.5;
    columnX3 = 480+columnGap*0.5;
    columnX4 = 480+columnGap*1.5;
    columnX5 = -200;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = (columnX3+columnX4)/2;
    bayX4 = -200;
    doorX = bayX2;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX4+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }

  if (columnCount == 5) {
    columnX1 = 480-columnGap*2;
    columnX2 = 480-columnGap;
    columnX3 = 480;
    columnX4 = 480+columnGap;
    columnX5 = 480+columnGap*2;
    bayX1 = (columnX1+columnX2)/2;
    bayX2 = (columnX2+columnX3)/2;
    bayX3 = (columnX3+columnX4)/2;
    bayX4 = (columnX4+columnX5)/2;
    doorX = bayX2;
    buildingLeft = columnX1-columnGap*0.65;
    buildingRight = columnX5+columnGap*0.65;
    buildingWidth = buildingRight-buildingLeft;
  }
}






function keyPressed() {
  if (key == ' ') {
    saveCanvas('Random_Order','png');
  }
}
