::lead Godot 4용 천 시뮬레이션 애드온을 C++로 만들어 공개했고, Godot Asset Store에서 445번 다운로드됐습니다.

## 머리카락, 치마, 꼬리가 캐릭터를 따라 흔들립니다

::loop /media/bone-cloth-skirt.mp4 /media/bone-cloth-tail-vault.mp4 /media/bone-cloth-collision.mp4

체인마다 시작 뼈와 끝 뼈를 고르고, 치마처럼 체인이 여럿이면 링크로 묶습니다. 프리셋 열 가지에서 출발해 값을 조절합니다.

## Unreal의 솔버를 옮기고, Godot에 맞는 도구를 새로 만들었습니다

::youtube B8XE65gJaQk Bone Cloth 튜토리얼

Unreal 플러그인 KawaiiPhysics의 솔버와 충돌 계산을 Godot 타입으로 다시 써서 옮겼습니다. 그 위의 Godot 쪽 설계는 새로 만들었습니다. SkeletonModifier3D 노드, 자식 노드로 붙이는 충돌체, 기즈모, 체인 편집 창, 프리셋 메뉴, 세 플랫폼 CI입니다.

## 거친 동작에도 모양이 무너지지 않습니다

::youtube wyOHvZir-po 원심력 효과

치마는 둥근 모양을 지키고, 회전하면 원심력으로 퍼집니다. 최대 거리와 백스톱이 몸을 뚫지 않게, tether가 접히지 않게 막고, 움직이는 발판 위에서도 튀지 않습니다. Magica Cloth 2의 방법을 참고해 직접 구현했습니다.

## 뼈 없는 옷도 칠해서 움직입니다

3D 툴바에서 옷을 Move, Fixed, Through로 칠하면, meshoptimizer로 줄인 메시의 점마다 본을 하나씩 붙입니다. 옷은 그 본에 스킨되어 GPU에서 움직이고, 블렌드셰이프도 그대로 남습니다.

## 프레임레이트가 달라도 같은 결과, 비용은 마이크로초 단위입니다

노드마다 정한 주기로 고정 스텝을 돌리고, 한 프레임에 도는 횟수에 상한을 둡니다. 본 모드 캐릭터 하나가 30, 60, 120fps에서 각각 118, 71, 48마이크로초입니다. 바람 노드로 서 있을 때도 날리고, 화면 밖이거나 멀어지면 계산을 멈춥니다.
