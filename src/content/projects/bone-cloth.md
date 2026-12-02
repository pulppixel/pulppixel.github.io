::lead Godot 4용 천 시뮬레이션 애드온을 C++로 만들어 공개했고, 첫 릴리스 후 한 달 동안 620번 다운로드됐습니다.

## 머리카락, 치마, 꼬리가 캐릭터를 따라 흔들립니다

::loop /media/bone-cloth-skirt.mp4 /media/bone-cloth-tail-vault.mp4 /media/bone-cloth-collision.mp4

Skeleton3D 아래에 노드 하나를 두고 시작 뼈와 끝 뼈만 고르면 움직입니다. 프리셋 열 가지에서 출발해 값을 조절합니다.

## Unreal의 솔버를 Godot으로 옮기고, 필요한 것을 더했습니다

::youtube B8XE65gJaQk Bone Cloth 튜토리얼

Unreal 플러그인 KawaiiPhysics의 솔버를 GDExtension(C++)으로 옮겼습니다. 그 위에 구, 캡슐, 박스, 평면 충돌과 뼈 없는 옷을 에디터에서 칠해 움직이는 메시 모드를 만들었습니다.

## 거친 동작에도 모양이 무너지지 않습니다

::youtube wyOHvZir-po 원심력 효과

치마는 둥근 모양을 지키고, 회전하면 원심력으로 퍼집니다. 최대 거리, 백스톱, 한쪽 방향 굽힘으로 천이 몸을 뚫거나 접히지 않게 막고, 움직이는 발판 위에서도 튀지 않습니다.

## 바람 노드 하나로 서 있을 때도 살아 있습니다

::youtube nMj-gu3MNsc Bone Cloth Wind3D

BoneClothWind3D를 씬에 두고 방향만 돌리면 머리카락과 옷이 바람에 날립니다. 노드마다 갱신 주기와 카메라 거리에 따른 생략을 따로 둘 수 있습니다.
