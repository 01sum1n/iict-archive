# 04　소리를 담는 그릇

Idea Market · 이수민 · 2026학년도 2학기 정보문화기술입문

벽의 각도와 간격을 바꿔 리듬을 만드는 3D 웹 악기 기획안이다.

![소리를 담는 그릇](../thumbnails/hw4.png)

[기획안 보기](https://01sum1n.github.io/iict-archive/reports/hw4.html) · [전체 목록](https://01sum1n.github.io/iict-archive/)

## 공간 구성과 음향 효과

도부터 시까지 일곱 음 중 하나를 골라 입자로 발사하는 악기를 구상했다. 입자는 벽에 부딪힐 때마다 소리를 낸다. 벽을 돌리면 입자가 튀는 방향이 달라지고, 마주 보는 두 벽을 가까이 옮기면 같은 음이 더 자주 반복된다.

## 음정과 화음

입자가 게이트를 지나면 음높이가 반음이나 한 옥타브만큼 바뀐다. 도·미·솔을 그릇에 모아 한꺼번에 내보내면 화음이 된다. 흡음 천으로 경로를 덮어 입자를 멈추지 않고도 소리를 끄거나, 특정 구간에 리버브와 에코를 넣을 수 있도록 계획했다.

## 구현과 전시 계획

p5.js의 WEBGL과 p5.sound로 시제품을 만드는 데 3주를 잡았다. 첫 주에는 충돌과 소리 재생을 구현하고, 둘째 주에는 게이트와 그릇을 추가한다. 마지막 주에는 음량과 조작 방식을 점검한다. 전시에서는 헤드폰을 쓰고 정면과 위에서 본 화면을 오가며 벽을 배치하도록 구상했다.

## 참고 작품과 도구

Fingerlab의 Musyc에서 도형이 부딪힐 때 소리가 나는 방식을, Dillon Bastan의 Divisions에서 충돌을 MIDI 음으로 변환하는 방식을 참고했다. 기획과 참고 작품 조사, 발표 자료 정리에 ChatGPT를 사용했다.

[Musyc](https://www.fingerlab.net/portfolio/musyc) · [Divisions](https://isotonikstudios.com/product/divisions-by-dillon-bastan/)

## 경로도 읽기

선은 입자가 이동할 경로를, 점은 벽에 부딪혀 소리가 날 위치를 나타냅니다.
