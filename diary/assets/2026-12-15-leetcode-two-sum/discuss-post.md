---
title: "Two Sum: LeetCode Discuss 풀이 글 초안"
tags:
  - plan
---

# Two Sum: LeetCode Discuss 풀이 글 초안

[[promotion#리트코드 초보자 (2026-12-15)]]의 첫 시험. 문제 [1. Two Sum](https://leetcode.com/problems/two-sum/)의 Solutions 탭에 메인테이너 계정(reddiana)으로 2026-12-20에 올림: https://leetcode.com/problems/two-sum/solutions/8654140/one-pass-hash-map-drawn-as-a-single-diag-5iky/

- 그림: `two-sum-pair.png`(이 폴더, 왼쪽 NS 차트 · 오른쪽 같은 로직의 플로차트, 같은 축척). NS 차트는 `two-sum.ns.svg`, 플로차트는 Claude가 손으로 그린 `two-sum-flowchart.svg`(색 · 기호는 M72와 같게). PNG는 `node render-pair.mjs <src/apps/web/node_modules/@playwright/test/index.mjs의 절대 경로>`로 다시 만든다. NS 차트만 쓸 때는 `two-sum-ns.png`.
- 공유 링크: `two-sum.link.txt`(이 폴더).
- 올리기 전에 확인할 것: 공식 규칙 글(`/discuss/…/1024854/rules-of-leetcode-discuss`)은 2026-12-15 "Post not exist"(410)였고, 고객센터에는 풀이 글의 자기 홍보 · 외부 링크 · AI 글 규칙이 없었다. 글쓰기 화면의 안내는 로그인해야 보여, 메인테이너가 Claude의 브라우저에서 로그인하면 Claude가 읽는다. Two Sum의 풀이 글은 이미 아주 많아(맨 위 글의 추천 1.5천 ~ 1.2만, 2026-12-20) 새 글이 묻히기 쉽다. 풀이 글은 그 문제를 Accept한 뒤에만 쓸 수 있을 수 있다(확인 못 함).
- 지문은 옮기지 않았다.
- 코드는 Java · Python 둘(LeetCode는 붙은 두 코드 블록 ```` ```java [] ```` · ```` ```python3 [] ````을 탭으로 보임). 그림의 글자는 두 언어 어느 쪽도 아닌 중립 표기(`nums[i]`, `empty map`). Java 코드는 메인테이너가 2026-12-20에 제출해 Accepted(66/66)를 받은 코드에서 돌려주는 순서만 `{seen.get(need), i}`로 바꿈(그림 · 표와 맞추려고, 순서는 상관없이 정답).

## 영어 (올릴 글)

Title: `One-pass hash map, drawn as a single diagram (Java, Python)`

~~~~text
# Intuition
For each number nums[i], the partner we need is target - nums[i]. If we have already seen that partner, we are done. So keep a map from value to index while scanning once.

# Variables
- `i`: the index we are looking at now, `nums[i]`: the number there.
- `need`: the number that would pair with `nums[i]`, that is `target - nums[i]`.
- `seen`: a hash map from each number we have already passed to its index. It answers "have I seen `need` before, and where?" in O(1).

# Approach
The whole solution fits in one Nassi–Shneiderman diagram (left; a structured flowchart without arrows: a loop is a box that wraps its body, an if splits into two columns):

[image: two-sum-pair.png]

The same logic as a flowchart is on the right, at the same scale.

[Edit](https://ariadnensd.com/#ns1.d.jZLBauMwFEV_RdxVC0qYdmZaMOQLZpml8UKpnh1R6clIz2lN8HbW843zJa2cBJfO0HZnjO85R7aPYBMIFeQprvIQ1pzX-dBBI0RLHtURbUzBCCqY5IxlWnG20DhQyi4yqhuNTCKOu1weF3qWX44tKvTeOIaG7Gl2WGrN4AUaezJ2K6OfzU48QcPHBzPfIMakYZ3pkgkZVX2EKzh7c14WzeNJEUj2seQU7ekY2yFc8RCyVmJSR3JdaLtox4W0K6QzoU_xgXJeEJmI1UZR6GVUwfSY9GV2u8zamJZJG5NyaqO-KYmquNeeuJO9Wqlieif__oGciazanMvVaobVrnnT8GNZu_bd0LEq9dAYaf4Y8yT9p-HnBw2JZEis6oKqC7fRqiQ0kwbHBXv7L_buk_dan8_TqI1yhVigl_H9F5rmjEbj4Ojp9HN6SxZV3WjEnvhyvTNsMypJA2kkyoOX7Rh20b-K_v7-g2maXgA) with AriadneNSD

Read it top to bottom:
1. seen = empty map: value → index of every number we have passed.
2. For each i: compute need = target - nums[i].
3. If need is in seen, the answer is [seen[need], i].
4. Otherwise remember nums[i]: seen[nums[i]] = i.

Example: nums = [2, 7, 11, 15], target = 13

| step | i | nums[i] | need | in seen? | what happens |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 2 | 11 | no | seen = {2: 0} |
| 2 | 1 | 7 | 6 | no | seen = {2: 0, 7: 1} |
| 3 | 2 | 11 | 2 | yes (index 0) | return [0, 2] |

Why check before storing? So a number is never paired with itself (nums = [3, 3], target = 6 still works: the second 3 finds the first).

# Complexity
- Time: O(n), one pass, each map lookup O(1) on average.
- Space: O(n) for the map.

# Code
```java []
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for(int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if(seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            } else {
                seen.put(nums[i], i);
            }
        }
        return new int[0];
    }
}
```
```python3 []
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i in range(len(nums)):
            need = target - nums[i]
            if need in seen:
                return [seen[need], i]
            seen[nums[i]] = i
        return []
```

---
I made AriadneNSD, the free NS diagram editor used above. This post was written in Korean and translated with AI.
~~~~

## 한국어 대역

제목: `해시 맵 한 번 훑기, 한 장의 그림으로 (Java, Python)`

### 직관
수 nums[i]마다 짝이 될 수는 target - nums[i]다. 그 짝을 이미 봤으면 끝이다. 그래서 한 번 훑으면서 값 → 인덱스 맵을 들고 간다.

### 변수
- `i`: 지금 보는 인덱스, `nums[i]`: 그 자리의 수.
- `need`: `nums[i]`와 짝이 될 수, 곧 `target - nums[i]`.
- `seen`: 이미 지나온 수마다 그 인덱스를 담는 해시 맵. "`need`를 전에 봤나, 봤다면 어디서?"에 O(1)로 답한다.

### 접근
풀이 전체가 NS 차트 한 장에 들어간다(왼쪽. 화살표 없는 구조적 순서도: 반복은 몸통을 감싸는 상자, if는 두 칸으로 갈라짐).

[그림: two-sum-pair.png]

오른쪽은 같은 로직의 플로차트다(같은 축척).

AriadneNSD로 [편집하기](https://ariadnensd.com/#ns1.d.jZLBauMwFEV_RdxVC0qYdmZaMOQLZpml8UKpnh1R6clIz2lN8HbW843zJa2cBJfO0HZnjO85R7aPYBMIFeQprvIQ1pzX-dBBI0RLHtURbUzBCCqY5IxlWnG20DhQyi4yqhuNTCKOu1weF3qWX44tKvTeOIaG7Gl2WGrN4AUaezJ2K6OfzU48QcPHBzPfIMakYZ3pkgkZVX2EKzh7c14WzeNJEUj2seQU7ekY2yFc8RCyVmJSR3JdaLtox4W0K6QzoU_xgXJeEJmI1UZR6GVUwfSY9GV2u8zamJZJG5NyaqO-KYmquNeeuJO9Wqlieif__oGciazanMvVaobVrnnT8GNZu_bd0LEq9dAYaf4Y8yT9p-HnBw2JZEis6oKqC7fRqiQ0kwbHBXv7L_buk_dan8_TqI1yhVigl_H9F5rmjEbj4Ojp9HN6SxZV3WjEnvhyvTNsMypJA2kkyoOX7Rh20b-K_v7-g2maXgA)

위에서 아래로 읽는다.
1. seen = empty map: 지나온 수마다 값 → 인덱스.
2. i마다 need = target - nums[i]를 구한다.
3. need가 seen에 있으면 답은 [seen[need], i].
4. 없으면 nums[i]를 기억한다: seen[nums[i]] = i.

예: nums = [2, 7, 11, 15], target = 13

| 단계 | i | nums[i] | need | seen에 있나 | 한 일 |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 2 | 11 | 없음 | seen = {2: 0} |
| 2 | 1 | 7 | 6 | 없음 | seen = {2: 0, 7: 1} |
| 3 | 2 | 11 | 2 | 있음(0번) | [0, 2]를 돌려줌 |

왜 넣기 전에 찾나? 수가 자기 자신과 짝지어지지 않게 하려고(nums = [3, 3], target = 6도 된다: 둘째 3이 첫째 3을 찾는다).

### 복잡도
- 시간: O(n), 한 번 훑고 맵 조회는 평균 O(1).
- 공간: 맵에 O(n).

### 코드
(위와 같음: Java · Python 두 탭)

---
위에서 쓴 무료 NS 차트 편집기 AriadneNSD는 제가 만들었습니다. 이 글은 한국어로 쓰고 AI로 옮겼습니다.
