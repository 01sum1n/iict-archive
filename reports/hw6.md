# 06　Surface Library

What If It Existed? · 이수민 · 2026-2 정보문화기술입문

채집한 표면을 글자와 패턴에 입히고 같은 재료에 손의 흔적을 남긴다.

![Surface Library](../thumbnails/hw6.png)

[작품 실행](https://01sum1n.github.io/iict-archive/assignment6/index.html) · [전체 목록](https://01sum1n.github.io/iict-archive/)

Import image로 사진을 열고 원하는 부분을 드래그한 뒤 Collect를 눌러 첫 재료를 만드세요.

## 표면을 빌려 오는 작업대

현실에서 본 천의 무늬나 종이 질감을 컴퓨터 안으로 가져와 새로운 재료처럼 쓸 수 있을까. 같은 재료로 만든 여러 요소가 사용 흔적을 공유하도록 했다. 화면은 흑백과 Pretendard Light로 구성해 채집한 재료가 먼저 보이도록 했다.

## 사진과 움직임 채집

사진을 불러오거나 Camera에서 카메라를 켠 뒤 영역을 선택한다. Collect는 정지 표면을 수집한다. Record 2 seconds는 약 2초 동안 12프레임을 저장한다.

## 글자와 무늬 만들기

Typography에서 캔버스를 클릭해 내용을 입력한다. Pattern은 드래그한 범위를 반복 무늬로 채우고, Stamp는 선택한 모양을 찍는다. Brush는 드래그로 그린다. Select와 Layers에서 요소를 선택하고 크기, 간격과 회전을 조절한다.

## 손의 흔적 공유하기

Material effects를 켜면 Touch로 움직임을 재생하고 Wear로 마모를 남길 수 있다. 같은 재료를 사용한 다른 요소에도 그 자국이 나타난다. Heal로 일부를 복원하거나 Restore로 해당 재료의 흔적을 지운다.

## 저장과 참고 자료

Resize는 작업지 크기를 바꾼다. Save project와 Open project는 재료와 흔적을 포함한 JSON 파일을 저장하고 불러온다. Export image는 캔버스를 PNG로 내보낸다. p5.js 1.10.0과 Pretendard를 사용했고 Antlii의 KLON과 DRIFT를 참고했다.

[KLON](https://antlii.work/klon-tool) · [DRIFT](https://antlii.work/drift-tool) · [Pretendard](https://github.com/orioncactus/pretendard)
