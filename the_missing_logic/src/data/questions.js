/**
 * THE MISSING LOGIC — FINAL 15-QUESTION EVENT BANK (45 Minutes | 50 Marks)
 * Q1-Q5  : Fill-the-Logic MCQs (patch_slot, 2m each = 10m)
 * Q6-Q9  : Code Ordering (arrange, 3m each = 12m)
 * Q10    : Number Spiral (numeric + diagram, 4m)
 * Q11    : The 1,000 Lockers (numeric + interactive simulator, 4m)
 * Q12    : Guaranteed Color Match (numeric + interactive marble box, 4m)
 * Q13    : Bit Flip (numeric + 7-bit register visualizer, 4m)
 * Q14    : Level 11 — The Negative Trap (array_neg, 4m)
 * Q15    : N-Horses Coverage (n_horses 5x5 board, 8m)
 *
 * NOTE: Marks & topic labels are internal for grading and NEVER displayed to participants.
 */

export const QUESTIONS = [
  // ==========================================
  // Q1-Q5: FILL-THE-LOGIC MCQs (2 Marks each = 10 Marks)
  // ==========================================
  {
    id: 'Q1',
    type: 'patch_slot',
    marks: 2,
    lang: 'pseudocode',
    prompt: 'Complete the missing condition so isPowerOfTwo(n) returns true if and only if n is a power of 2 (e.g., 1, 2, 4, 8, ...).',
    code: `function isPowerOfTwo(n):
    if (n <= 0):
        return false
    return ([[MISSING_GAP]])`,
    options: [
      { id: 'A', text: '(n & (n - 1)) == 0' },
      { id: 'B', text: '(n | (n - 1)) == 0' },
      { id: 'C', text: '(n ^ (n - 1)) == 0' },
      { id: 'D', text: '(n & (n + 1)) == 0' },
    ],
    answerHash: '82eba227d9860c4eafee0e1dbb48252d65caf30ca133da862abe861135cc8312',
  },
  {
    id: 'Q2',
    type: 'patch_slot',
    marks: 2,
    lang: 'pseudocode',
    prompt: 'Complete the missing condition to move all 0s to the end of array A[0..n-1] in-place while preserving the relative order of non-zero elements.',
    code: `function moveZeros(A, n):
    pos = 0
    for i = 0 to n - 1:
        if ([[MISSING_GAP]]):
            swap(A[pos], A[i])
            pos = pos + 1`,
    options: [
      { id: 'A', text: 'A[i] == 0' },
      { id: 'B', text: 'A[i] != 0' },
      { id: 'C', text: 'A[pos] == 0' },
      { id: 'D', text: 'A[i] != A[pos]' },
    ],
    answerHash: '901d33bb7e15a8f99789740daba21efc4e4516f27c8e0bc9a2e78e9e1861e6c7',
  },
  {
    id: 'Q3',
    type: 'patch_slot',
    marks: 2,
    lang: 'pseudocode',
    prompt: 'An array A[0..n-1] has no two adjacent equal elements (A[i] != A[i + 1]). Complete the missing condition to find the index of any peak element (greater than its neighbors) in O(log n) time.',
    code: `function findPeak(A, n):
    low = 0, high = n - 1
    while (low < high):
        mid = low + (high - low) / 2
        if ([[MISSING_GAP]]):
            high = mid
        else:
            low = mid + 1
    return low`,
    options: [
      { id: 'A', text: 'A[mid] > A[mid + 1]' },
      { id: 'B', text: 'A[mid] < A[mid + 1]' },
      { id: 'C', text: 'A[mid] > A[mid - 1]' },
      { id: 'D', text: 'A[mid] >= A[high]' },
    ],
    answerHash: 'd00e2ec8ae7272b140bb120d020b33109e3bb3e5dafd0a6b29dc348520212765',
  },
  {
    id: 'Q4',
    type: 'patch_slot',
    marks: 2,
    lang: 'pseudocode',
    prompt: 'Array A[0..n-1] contains only 0s, 1s, and 2s. Complete the missing loop condition so sort012(A, n) sorts the array in-place in a single O(n) pass without missing the final unprocessed element.',
    code: `function sort012(A, n):
    low = 0, mid = 0, high = n - 1
    while ([[MISSING_GAP]]):
        if (A[mid] == 0):
            swap(A[low], A[mid])
            low = low + 1
            mid = mid + 1
        else if (A[mid] == 1):
            mid = mid + 1
        else:
            swap(A[mid], A[high])
            high = high - 1`,
    options: [
      { id: 'A', text: 'mid < high' },
      { id: 'B', text: 'low <= high' },
      { id: 'C', text: 'mid <= high' },
      { id: 'D', text: 'mid < n' },
    ],
    answerHash: 'c25821bd83d637624ad955f80d3b6b417bb3ab31c89eb18d09831a2451561428',
  },
  {
    id: 'Q5',
    type: 'patch_slot',
    marks: 2,
    lang: 'pseudocode',
    prompt: 'Complete the missing loop condition so nextGreater(A, n) fills res[i] with the first element to the right of A[i] that is strictly greater than A[i] (or -1 if none exists).',
    code: `function nextGreater(A, n):
    res = array of size n initialized to -1
    stack = []  // stores indices
    for i = 0 to n - 1:
        while (not stack.isEmpty() and [[MISSING_GAP]]):
            idx = stack.pop()
            res[idx] = A[i]
        stack.push(i)
    return res`,
    options: [
      { id: 'A', text: 'A[stack.top()] < A[i]' },
      { id: 'B', text: 'A[stack.top()] > A[i]' },
      { id: 'C', text: 'stack.top() < A[i]' },
      { id: 'D', text: 'A[stack.top()] <= A[i]' },
    ],
    answerHash: '5add29ce912e0bfea6845521409423b7b6e6b041d70a677022b452f15d895034',
  },

  // ==========================================
  // Q6-Q9: CODE ORDERING (3 Marks each = 12 Marks)
  // ==========================================
  {
    id: 'Q6',
    type: 'arrange',
    marks: 3,
    prompt: 'Reverse a Singly Linked List — Arrange the 4 lines inside while (curr != NULL): to reverse a singly linked list in-place without losing the rest of the list.',
    lines: [
      { id: '1', text: 'curr.next = prev' },
      { id: '2', text: 'prev = curr' },
      { id: '3', text: 'nextNode = curr.next' },
      { id: '4', text: 'curr = nextNode' },
    ],
    answerHash: '04073edf8b4a8743e0c20aaafdf0199802829e71694c82969981f9cfe496fa07',
  },
  {
    id: 'Q7',
    type: 'arrange',
    marks: 3,
    prompt: 'Euclidean GCD — Arrange these 4 lines inside function gcd(a, b): to compute the Greatest Common Divisor of two non-negative integers a and b.',
    lines: [
      { id: '1', text: 'rem = a % b' },
      { id: '2', text: 'return a' },
      { id: '3', text: 'while (b != 0):' },
      { id: '4', text: 'a = b; b = rem' },
    ],
    answerHash: 'fffe3714b0439ae6b33e8d85b3db2376840e9bb284de57d542509c6eb11a0ddc',
  },
  {
    id: 'Q8',
    type: 'arrange',
    marks: 3,
    prompt: 'Insertion Sort (Inner Pass) — Arrange these 5 lines inside for i = 1 to n - 1: to shift elements greater than key to the right and place key in its sorted position.',
    lines: [
      { id: '1', text: 'A[j + 1] = A[j]' },
      { id: '2', text: 'key = A[i], j = i - 1' },
      { id: '3', text: 'A[j + 1] = key' },
      { id: '4', text: 'while (j >= 0 and A[j] > key):' },
      { id: '5', text: 'j = j - 1' },
    ],
    answerHash: 'd8f3d933cae8ebebba610ceafd97cf412cfa8fe981d6200e95b36b74375ce1a4',
  },
  {
    id: 'Q9',
    type: 'arrange',
    marks: 3,
    prompt: 'Breadth-First Search (BFS) — Arrange these 5 lines inside function bfs(start, adj, visited): to perform a standard BFS traversal from start.',
    lines: [
      { id: '1', text: 'for v in adj[u]:' },
      { id: '2', text: 'if (not visited[v]): visited[v] = true; queue.push(v)' },
      { id: '3', text: 'while (not queue.isEmpty()):' },
      { id: '4', text: 'u = queue.pop()' },
      { id: '5', text: 'visited[start] = true; queue.push(start)' },
    ],
    answerHash: 'edb49fa583cc6d573d74be9429ffcaee3cf4e541454ddf3e859ab340df8a9fc4',
  },

  // ==========================================
  // Q10-Q15: VISUAL & INTERACTIVE LOGIC PUZZLES
  // ==========================================
  {
    id: 'Q10',
    type: 'numeric',
    marks: 4,
    prompt: 'A number spiral is an infinite grid whose upper-left square has number 1 (first five layers shown). Deduce the layer pattern and find the exact number located at row y = 12 and column x = 7 (1-indexed from top-left).',
    image: '/q11_spiral.png',
    imageAlt: 'First five layers of the number spiral grid',
    specs: [
      { label: 'Row (y)', value: '12' },
      { label: 'Column (x)', value: '7' },
      { label: 'Sample Check (y=4, x=2)', value: '15' },
    ],
    answerHash: 'e976daa33bfa82d69a846df70f988345efd4f9b1558ee877216a4e6239cb0603',
  },
  {
    id: 'Q11',
    type: 'numeric',
    marks: 4,
    visualType: 'lockers',
    prompt: 'There are 1,000 lockers numbered 1 to 1000, all initially closed. In Pass 1 you toggle every locker; in Pass 2 every 2nd locker; in Pass k every k-th locker up to Pass 1000. The sample trace below shows Initial State and Passes 1 to 3 on Lockers #1–#12. How many lockers remain open out of 1,000 after Pass 1,000?',
    answerHash: '76cc4a2e10c319d68b39de829c0be63d435b3186d50999f11dc56a550d7a8213',
  },
  {
    id: 'Q12',
    type: 'numeric',
    marks: 4,
    visualType: 'marbles',
    prompt: 'A box contains 12 Red, 15 Blue, 9 Green, and 7 Yellow marbles. You draw marbles blindly one by one without replacement. What is the minimum number of marbles you must draw to be certain of having at least 4 marbles of the same color?',
    answerHash: '3ea05ce8de1dd8cf2909063525070fa8ebca117c26086f79ffe49f66495c5fb3',
  },
  {
    id: 'Q13',
    type: 'numeric',
    marks: 4,
    prompt: 'The system stores its security key as the binary representation of 77. You are allowed to flip exactly one bit of 77 to make the resulting value as large as possible. What is the maximum resulting integer?',
    answerHash: '143cf242ab15f18e8e4ce06225bdd797382f6b19c1cbe8bc99eb41bbef869ce0',
  },
  {
    id: 'Q14',
    type: 'array_neg',
    marks: 4,
    lang: 'pseudocode',
    prompt: 'The system needs to find the largest value from a stream of numbers, but this function fails on an unusual input. Enter the smallest possible input array (e.g. [x]) that proves findMax is incorrect.',
    code: `int findMax(vector<int>& a) {
    int maximum = 0;
    for (int x : a) {
        if (x > maximum)
            maximum = x;
    }
    return maximum;
}`,
    answerHash: 'def4f0998d5ba2c0bc427d3ef63382f5226c1c027295eee9c057d9d7a2e1c0b0',
  },
  {
    id: 'Q15',
    type: 'n_horses',
    marks: 8,
    boardSize: 5,
    prompt: 'Place exactly 5 horses on the 5×5 board so that every single square on the board is either occupied by a horse or attacked by at least one horse via an L-shaped knight move.',
    answerHash: 'e5a4161748f10bb0914ca5067299c8dd0867e819024c63cc3bfb9d9e523559c1',
  },
];
