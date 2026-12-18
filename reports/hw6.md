# 06　Surface Library

What If It Existed? · 이수민 · 2026학년도 2학기 정보문화기술입문

사진이나 카메라 영상에서 고른 질감으로 글자와 패턴을 만드는 도구다.

![Surface Library](../thumbnails/hw6.png)

[작품 실행](https://01sum1n.github.io/iict-archive/assignment6/index.html) · [전체 목록](https://01sum1n.github.io/iict-archive/)

## 재료를 공유하는 방식

천의 짜임이나 종이의 결을 글자와 패턴에 함께 쓰고 싶었다. 같은 재료로 만든 글자 한쪽을 문지르면 패턴의 같은 부분도 닳도록 만들었다. 재료의 색이 잘 보이도록 도구와 메뉴는 흑백으로 구성했다.

## 사진과 영상에서 질감 추출

사진이나 카메라 화면에서 영역을 선택하고 Collect를 누르면 정지 이미지가 저장된다. 카메라 모드의 Record 2 seconds를 누르면 2초 동안 12프레임이 저장된다. 이 재료에 Touch를 쓰면 촬영한 움직임이 재생된다.

## 글자와 패턴

Typography로 글자를 입력하고 Pattern으로 드래그한 범위를 반복 무늬로 채운다. Stamp는 도형을 찍을 때, Brush는 선을 그릴 때 쓴다. Select와 Layers에서 각 요소의 위치와 크기를 조정한다.

## 재료의 마모와 복원

마모 자국은 원본 재료 위의 좌표로 저장했다. Material effects를 켜고 Wear로 문지르면 그 재료를 쓴 모든 레이어에 자국이 생긴다. Heal로 일부를 복원하거나 Restore로 해당 재료의 자국을 모두 지울 수 있다.

## 저장과 참고 자료

Resize로 캔버스 크기를 바꾼다. Save project는 재료와 마모 기록을 포함한 JSON 파일을 저장하고, Open project는 그 파일을 다시 연다. Export image는 현재 화면을 PNG로 저장한다. p5.js 1.10.0과 Pretendard를 사용했고 Antlii의 KLON과 DRIFT를 참고했다.

[KLON](https://antlii.work/klon-tool) · [DRIFT](https://antlii.work/drift-tool) · [Pretendard](https://github.com/orioncactus/pretendard)

## 조작 방법

Import image로 사진을 열고 원하는 부분을 드래그한 뒤 Collect를 누르세요. Typography를 선택하고 캔버스를 클릭하면 그 질감으로 글자를 쓸 수 있습니다.
