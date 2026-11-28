import { Difficulty, DsaProblem, LevelTier, Priority } from "@/lib/types";

type RawProblem = [
  id: string,
  title: string,
  topic: string,
  subtopic: string,
  difficulty: Difficulty,
  levelTier: LevelTier,
  priority: Priority,
  estimatedMinutes: number,
  slugOrUrl: string
];

function toUrl(slugOrUrl: string): string {
  if (slugOrUrl.startsWith("http")) return slugOrUrl;
  return `https://leetcode.com/problems/${slugOrUrl}/`;
}

// Curated TakeUForward (Striver A2Z / SDE / Master Patterns) DSA Problem Bank
// Ordered progressively from fundamentals through advanced interview topics.
const RAW_PROBLEMS: RawProblem[] = [
  // 1. Basics & Math / Hashing (Beginner foundations)
  ["bas-01", "Reverse Integer", "Basics & Hashing", "Basic Math", "Medium", "Beginner", "Standard", 20, "reverse-integer"],
  ["bas-02", "Palindrome Number", "Basics & Hashing", "Basic Math", "Easy", "Beginner", "Core", 15, "palindrome-number"],
  ["bas-03", "Valid Palindrome", "Basics & Hashing", "Basic Recursion", "Easy", "Beginner", "Core", 20, "valid-palindrome"],
  ["bas-04", "Fibonacci Number", "Basics & Hashing", "Basic Recursion", "Easy", "Beginner", "Standard", 15, "fibonacci-number"],
  ["bas-05", "Frequency of the Most Frequent Element", "Basics & Hashing", "Hashing", "Medium", "Beginner", "Standard", 35, "frequency-of-the-most-frequent-element"],
  ["bas-06", "Valid Anagram", "Basics & Hashing", "Hashing", "Easy", "Beginner", "Core", 15, "valid-anagram"],

  // 2. Sorting Techniques
  ["srt-01", "Sort an Array (Merge Sort)", "Sorting", "Merge Sort", "Medium", "Beginner", "Core", 30, "sort-an-array"],
  ["srt-02", "Sort Colors (Dutch National Flag)", "Sorting", "Three-Way Partition", "Medium", "Intermediate", "Core", 25, "sort-colors"],
  ["srt-03", "Largest Number", "Sorting", "Custom Comparator", "Medium", "Beginner", "Standard", 25, "largest-number"],
  ["srt-04", "Merge Sorted Array", "Sorting", "Two Pointer Merge", "Easy", "Beginner", "Core", 20, "merge-sorted-array"],

  // 3. Arrays (Easy -> Medium -> Hard — Striver Core)
  ["arr-01", "Check if Array Is Sorted and Rotated", "Arrays", "Easy Arrays", "Easy", "Beginner", "Standard", 15, "check-if-array-is-sorted-and-rotated"],
  ["arr-02", "Remove Duplicates from Sorted Array", "Arrays", "Easy Arrays", "Easy", "Beginner", "Core", 15, "remove-duplicates-from-sorted-array"],
  ["arr-03", "Rotate Array", "Arrays", "Easy Arrays", "Medium", "Beginner", "Core", 20, "rotate-array"],
  ["arr-04", "Move Zeroes", "Arrays", "Easy Arrays", "Easy", "Beginner", "Core", 15, "move-zeroes"],
  ["arr-05", "Missing Number", "Arrays", "Easy Arrays", "Easy", "Beginner", "Core", 15, "missing-number"],
  ["arr-06", "Max Consecutive Ones", "Arrays", "Easy Arrays", "Easy", "Beginner", "Standard", 15, "max-consecutive-ones"],
  ["arr-07", "Single Number", "Arrays", "Easy Arrays", "Easy", "Beginner", "Core", 15, "single-number"],
  ["arr-08", "Two Sum", "Arrays", "Medium Arrays", "Easy", "Intermediate", "Core", 20, "two-sum"],
  ["arr-09", "Majority Element (Moore's Voting)", "Arrays", "Medium Arrays", "Easy", "Intermediate", "Core", 20, "majority-element"],
  ["arr-10", "Maximum Subarray (Kadane's Algorithm)", "Arrays", "Medium Arrays", "Medium", "Intermediate", "Core", 25, "maximum-subarray"],
  ["arr-11", "Best Time to Buy and Sell Stock", "Arrays", "Medium Arrays", "Easy", "Intermediate", "Core", 20, "best-time-to-buy-and-sell-stock"],
  ["arr-12", "Rearrange Array Elements by Sign", "Arrays", "Medium Arrays", "Medium", "Beginner", "Standard", 20, "rearrange-array-elements-by-sign"],
  ["arr-13", "Next Permutation", "Arrays", "Medium Arrays", "Medium", "Advanced", "Core", 35, "next-permutation"],
  ["arr-14", "Longest Consecutive Sequence", "Arrays", "Medium Arrays", "Medium", "Advanced", "Core", 30, "longest-consecutive-sequence"],
  ["arr-15", "Set Matrix Zeroes", "Arrays", "Matrix", "Medium", "Intermediate", "Core", 30, "set-matrix-zeroes"],
  ["arr-16", "Rotate Image", "Arrays", "Matrix", "Medium", "Intermediate", "Core", 25, "rotate-image"],
  ["arr-17", "Spiral Matrix", "Arrays", "Matrix", "Medium", "Intermediate", "Standard", 30, "spiral-matrix"],
  ["arr-18", "Subarray Sum Equals K", "Arrays", "Prefix Sum", "Medium", "Advanced", "Core", 30, "subarray-sum-equals-k"],
  ["arr-19", "Pascal's Triangle", "Arrays", "Hard Arrays", "Easy", "Beginner", "Standard", 20, "pascals-triangle"],
  ["arr-20", "Majority Element II", "Arrays", "Hard Arrays", "Medium", "Intermediate", "Standard", 30, "majority-element-ii"],
  ["arr-21", "3Sum", "Arrays", "Hard Arrays", "Medium", "Advanced", "Core", 35, "3sum"],
  ["arr-22", "4Sum", "Arrays", "Hard Arrays", "Medium", "Intermediate", "Standard", 35, "4sum"],
  ["arr-23", "Merge Intervals", "Arrays", "Hard Arrays", "Medium", "Advanced", "Core", 30, "merge-intervals"],
  ["arr-24", "Find the Duplicate Number", "Arrays", "Hard Arrays", "Medium", "Advanced", "Core", 30, "find-the-duplicate-number"],
  ["arr-25", "Reverse Pairs", "Arrays", "Hard Arrays", "Hard", "Advanced", "Core", 45, "reverse-pairs"],
  ["arr-26", "Maximum Product Subarray", "Arrays", "Hard Arrays", "Medium", "Advanced", "Core", 35, "maximum-product-subarray"],

  // 4. Binary Search (1D, Answer Space, 2D)
  ["bs-01", "Binary Search", "Binary Search", "1D Arrays", "Easy", "Beginner", "Core", 15, "binary-search"],
  ["bs-02", "Search Insert Position", "Binary Search", "1D Arrays", "Easy", "Beginner", "Standard", 15, "search-insert-position"],
  ["bs-03", "Find First and Last Position of Element", "Binary Search", "1D Arrays", "Medium", "Intermediate", "Core", 25, "find-first-and-last-position-of-element-in-sorted-array"],
  ["bs-04", "Search in Rotated Sorted Array", "Binary Search", "1D Arrays", "Medium", "Advanced", "Core", 30, "search-in-rotated-sorted-array"],
  ["bs-05", "Search in Rotated Sorted Array II", "Binary Search", "1D Arrays", "Medium", "Intermediate", "Standard", 30, "search-in-rotated-sorted-array-ii"],
  ["bs-06", "Find Minimum in Rotated Sorted Array", "Binary Search", "1D Arrays", "Medium", "Intermediate", "Core", 25, "find-minimum-in-rotated-sorted-array"],
  ["bs-07", "Single Element in a Sorted Array", "Binary Search", "1D Arrays", "Medium", "Intermediate", "Core", 25, "single-element-in-a-sorted-array"],
  ["bs-08", "Find Peak Element", "Binary Search", "1D Arrays", "Medium", "Advanced", "Core", 25, "find-peak-element"],
  ["bs-09", "Koko Eating Bananas", "Binary Search", "BS on Answers", "Medium", "Intermediate", "Core", 30, "koko-eating-bananas"],
  ["bs-10", "Minimum Number of Days to Make m Bouquets", "Binary Search", "BS on Answers", "Medium", "Intermediate", "Standard", 35, "minimum-number-of-days-to-make-m-bouquets"],
  ["bs-11", "Capacity To Ship Packages Within D Days", "Binary Search", "BS on Answers", "Medium", "Intermediate", "Core", 30, "capacity-to-ship-packages-within-d-days"],
  ["bs-12", "Aggressive Cows / Magnetic Force Between Two Balls", "Binary Search", "BS on Answers", "Medium", "Advanced", "Core", 35, "magnetic-force-between-two-balls"],
  ["bs-13", "Split Array Largest Sum (Book Allocation)", "Binary Search", "BS on Answers", "Hard", "Advanced", "Core", 40, "split-array-largest-sum"],
  ["bs-14", "Median of Two Sorted Arrays", "Binary Search", "BS on Answers", "Hard", "Advanced", "Core", 50, "median-of-two-sorted-arrays"],
  ["bs-15", "Search a 2D Matrix", "Binary Search", "2D Arrays", "Medium", "Intermediate", "Core", 25, "search-a-2d-matrix"],
  ["bs-16", "Search a 2D Matrix II", "Binary Search", "2D Arrays", "Medium", "Intermediate", "Standard", 25, "search-a-2d-matrix-ii"],
  ["bs-17", "Find a Peak Element II", "Binary Search", "2D Arrays", "Medium", "Advanced", "DeepDive", 40, "find-a-peak-element-ii"],

  // 5. Strings
  ["str-01", "Remove Outermost Parentheses", "Strings", "Basic Strings", "Easy", "Beginner", "Standard", 20, "remove-outermost-parentheses"],
  ["str-02", "Reverse Words in a String", "Strings", "Basic Strings", "Medium", "Beginner", "Core", 25, "reverse-words-in-a-string"],
  ["str-03", "Longest Common Prefix", "Strings", "Basic Strings", "Easy", "Beginner", "Core", 20, "longest-common-prefix"],
  ["str-04", "Isomorphic Strings", "Strings", "Basic Strings", "Easy", "Beginner", "Standard", 20, "isomorphic-strings"],
  ["str-05", "Sort Characters By Frequency", "Strings", "Medium Strings", "Medium", "Intermediate", "Standard", 25, "sort-characters-by-frequency"],
  ["str-06", "Roman to Integer", "Strings", "Medium Strings", "Easy", "Beginner", "Standard", 20, "roman-to-integer"],
  ["str-07", "String to Integer (atoi)", "Strings", "Medium Strings", "Medium", "Intermediate", "Standard", 30, "string-to-integer-atoi"],
  ["str-08", "Longest Palindromic Substring", "Strings", "Medium Strings", "Medium", "Advanced", "Core", 35, "longest-palindromic-substring"],
  ["str-09", "Find the Index of the First Occurrence (KMP / Z)", "Strings", "Pattern Matching", "Easy", "Intermediate", "Core", 30, "find-the-index-of-the-first-occurrence-in-a-string"],
  ["str-10", "Repeated String Match (Rabin-Karp)", "Strings", "Pattern Matching", "Medium", "Advanced", "DeepDive", 35, "repeated-string-match"],
  ["str-11", "Shortest Palindrome", "Strings", "Hard Strings", "Hard", "Advanced", "DeepDive", 45, "shortest-palindrome"],

  // 6. Linked Lists
  ["ll-01", "Middle of the Linked List", "Linked Lists", "Singly LL", "Easy", "Beginner", "Core", 15, "middle-of-the-linked-list"],
  ["ll-02", "Reverse Linked List", "Linked Lists", "Singly LL", "Easy", "Intermediate", "Core", 20, "reverse-linked-list"],
  ["ll-03", "Linked List Cycle", "Linked Lists", "Fast & Slow Pointers", "Easy", "Intermediate", "Core", 20, "linked-list-cycle"],
  ["ll-04", "Linked List Cycle II", "Linked Lists", "Fast & Slow Pointers", "Medium", "Intermediate", "Core", 25, "linked-list-cycle-ii"],
  ["ll-05", "Palindrome Linked List", "Linked Lists", "Singly LL", "Easy", "Intermediate", "Standard", 25, "palindrome-linked-list"],
  ["ll-06", "Odd Even Linked List", "Linked Lists", "Singly LL", "Medium", "Beginner", "Standard", 25, "odd-even-linked-list"],
  ["ll-07", "Remove Nth Node From End of List", "Linked Lists", "Two Pointers", "Medium", "Intermediate", "Core", 25, "remove-nth-node-from-end-of-list"],
  ["ll-08", "Sort List", "Linked Lists", "Merge Sort LL", "Medium", "Intermediate", "Standard", 35, "sort-list"],
  ["ll-09", "Intersection of Two Linked Lists", "Linked Lists", "Two Pointers", "Easy", "Intermediate", "Core", 20, "intersection-of-two-linked-lists"],
  ["ll-10", "Add Two Numbers", "Linked Lists", "Singly LL", "Medium", "Intermediate", "Core", 25, "add-two-numbers"],
  ["ll-11", "Merge Two Sorted Lists", "Linked Lists", "Singly LL", "Easy", "Beginner", "Core", 20, "merge-two-sorted-lists"],
  ["ll-12", "Reverse Nodes in k-Group", "Linked Lists", "Hard LL", "Hard", "Advanced", "Core", 45, "reverse-nodes-in-k-group"],
  ["ll-13", "Rotate List", "Linked Lists", "Medium LL", "Medium", "Intermediate", "Standard", 25, "rotate-list"],
  ["ll-14", "Copy List with Random Pointer", "Linked Lists", "Hard LL", "Medium", "Advanced", "Core", 35, "copy-list-with-random-pointer"],

  // 7. Recursion & Backtracking
  ["rec-01", "Pow(x, n)", "Recursion & Backtracking", "Binary Exponentiation", "Medium", "Intermediate", "Core", 25, "powx-n"],
  ["rec-02", "Generate Parentheses", "Recursion & Backtracking", "Subsequences", "Medium", "Intermediate", "Core", 30, "generate-parentheses"],
  ["rec-03", "Subsets", "Recursion & Backtracking", "Subsequences", "Medium", "Intermediate", "Core", 25, "subsets"],
  ["rec-04", "Combination Sum", "Recursion & Backtracking", "Subsequences", "Medium", "Intermediate", "Core", 30, "combination-sum"],
  ["rec-05", "Combination Sum II", "Recursion & Backtracking", "Subsequences", "Medium", "Intermediate", "Core", 30, "combination-sum-ii"],
  ["rec-06", "Subsets II", "Recursion & Backtracking", "Subsequences", "Medium", "Intermediate", "Standard", 25, "subsets-ii"],
  ["rec-07", "Palindrome Partitioning", "Recursion & Backtracking", "Backtracking", "Medium", "Advanced", "Core", 35, "palindrome-partitioning"],
  ["rec-08", "Word Search", "Recursion & Backtracking", "Grid Backtracking", "Medium", "Advanced", "Core", 35, "word-search"],
  ["rec-09", "N-Queens", "Recursion & Backtracking", "Hard Backtracking", "Hard", "Advanced", "Core", 45, "n-queens"],
  ["rec-10", "Sudoku Solver", "Recursion & Backtracking", "Hard Backtracking", "Hard", "Advanced", "Core", 45, "sudoku-solver"],
  ["rec-11", "Permutation Sequence", "Recursion & Backtracking", "Math + Recursion", "Hard", "Advanced", "DeepDive", 40, "permutation-sequence"],
  ["rec-12", "Expression Add Operators", "Recursion & Backtracking", "Hard Backtracking", "Hard", "Advanced", "DeepDive", 45, "expression-add-operators"],

  // 8. Bit Manipulation
  ["bit-01", "Power of Two", "Bit Manipulation", "Basics", "Easy", "Beginner", "Standard", 15, "power-of-two"],
  ["bit-02", "Minimum Bit Flips to Convert Number", "Bit Manipulation", "Basics", "Easy", "Beginner", "Standard", 15, "minimum-bit-flips-to-convert-number"],
  ["bit-03", "Divide Two Integers", "Bit Manipulation", "Bit Arithmetic", "Medium", "Intermediate", "Standard", 35, "divide-two-integers"],
  ["bit-04", "Single Number III", "Bit Manipulation", "XOR Tricks", "Medium", "Intermediate", "Core", 30, "single-number-iii"],
  ["bit-05", "Count Primes (Sieve of Eratosthenes)", "Bit Manipulation", "Advanced Math", "Medium", "Intermediate", "Standard", 25, "count-primes"],

  // 9. Stacks & Queues
  ["stk-01", "Valid Parentheses", "Stacks & Queues", "Basics", "Easy", "Beginner", "Core", 15, "valid-parentheses"],
  ["stk-02", "Implement Queue using Stacks", "Stacks & Queues", "Design", "Easy", "Beginner", "Core", 20, "implement-queue-using-stacks"],
  ["stk-03", "Min Stack", "Stacks & Queues", "Design", "Medium", "Intermediate", "Core", 25, "min-stack"],
  ["stk-04", "Next Greater Element I", "Stacks & Queues", "Monotonic Stack", "Easy", "Beginner", "Core", 20, "next-greater-element-i"],
  ["stk-05", "Next Greater Element II", "Stacks & Queues", "Monotonic Stack", "Medium", "Intermediate", "Core", 30, "next-greater-element-ii"],
  ["stk-06", "Trapping Rain Water", "Stacks & Queues", "Two Pointer / Stack", "Hard", "Advanced", "Core", 40, "trapping-rain-water"],
  ["stk-07", "Sum of Subarray Minimums", "Stacks & Queues", "Monotonic Stack", "Medium", "Advanced", "Core", 40, "sum-of-subarray-minimums"],
  ["stk-08", "Asteroid Collision", "Stacks & Queues", "Monotonic Stack", "Medium", "Intermediate", "Standard", 25, "asteroid-collision"],
  ["stk-09", "Remove K Digits", "Stacks & Queues", "Monotonic Stack", "Medium", "Intermediate", "Standard", 30, "remove-k-digits"],
  ["stk-10", "Largest Rectangle in Histogram", "Stacks & Queues", "Monotonic Stack", "Hard", "Advanced", "Core", 45, "largest-rectangle-in-histogram"],
  ["stk-11", "Maximal Rectangle", "Stacks & Queues", "Monotonic Stack", "Hard", "Advanced", "DeepDive", 45, "maximal-rectangle"],
  ["stk-12", "Sliding Window Maximum", "Stacks & Queues", "Monotonic Deque", "Hard", "Advanced", "Core", 40, "sliding-window-maximum"],
  ["stk-13", "Online Stock Span", "Stacks & Queues", "Monotonic Stack", "Medium", "Intermediate", "Standard", 25, "online-stock-span"],
  ["stk-14", "LRU Cache", "Stacks & Queues", "Design", "Medium", "Advanced", "Core", 45, "lru-cache"],
  ["stk-15", "LFU Cache", "Stacks & Queues", "Design", "Hard", "Advanced", "DeepDive", 55, "lfu-cache"],

  // 10. Sliding Window & Two Pointers
  ["sw-01", "Longest Substring Without Repeating Characters", "Sliding Window & Two Pointers", "Variable Window", "Medium", "Intermediate", "Core", 30, "longest-substring-without-repeating-characters"],
  ["sw-02", "Max Consecutive Ones III", "Sliding Window & Two Pointers", "Variable Window", "Medium", "Intermediate", "Core", 25, "max-consecutive-ones-iii"],
  ["sw-03", "Fruit Into Baskets", "Sliding Window & Two Pointers", "Variable Window", "Medium", "Intermediate", "Standard", 25, "fruit-into-baskets"],
  ["sw-04", "Longest Repeating Character Replacement", "Sliding Window & Two Pointers", "Variable Window", "Medium", "Advanced", "Core", 35, "longest-repeating-character-replacement"],
  ["sw-05", "Binary Subarrays With Sum", "Sliding Window & Two Pointers", "AtMost(K) Pattern", "Medium", "Intermediate", "Core", 30, "binary-subarrays-with-sum"],
  ["sw-06", "Count Number of Nice Subarrays", "Sliding Window & Two Pointers", "AtMost(K) Pattern", "Medium", "Intermediate", "Standard", 30, "count-number-of-nice-subarrays"],
  ["sw-07", "Maximum Points You Can Obtain from Cards", "Sliding Window & Two Pointers", "Fixed Window", "Medium", "Intermediate", "Standard", 25, "maximum-points-you-can-obtain-from-cards"],
  ["sw-08", "Subarrays with K Different Integers", "Sliding Window & Two Pointers", "Hard Window", "Hard", "Advanced", "Core", 45, "subarrays-with-k-different-integers"],
  ["sw-09", "Minimum Window Substring", "Sliding Window & Two Pointers", "Hard Window", "Hard", "Advanced", "Core", 45, "minimum-window-substring"],

  // 11. Heaps & Priority Queue
  ["hp-01", "Kth Largest Element in an Array", "Heaps", "Top K", "Medium", "Intermediate", "Core", 25, "kth-largest-element-in-an-array"],
  ["hp-02", "Merge k Sorted Lists", "Heaps", "K-Way Merge", "Hard", "Advanced", "Core", 40, "merge-k-sorted-lists"],
  ["hp-03", "Task Scheduler", "Heaps", "Scheduling", "Medium", "Intermediate", "Core", 35, "task-scheduler"],
  ["hp-04", "Hand of Straights", "Heaps", "Greedy + Heap", "Medium", "Intermediate", "Standard", 30, "hand-of-straights"],
  ["hp-05", "Design Twitter", "Heaps", "Design", "Medium", "Advanced", "DeepDive", 40, "design-twitter"],
  ["hp-06", "Top K Frequent Elements", "Heaps", "Top K", "Medium", "Intermediate", "Core", 25, "top-k-frequent-elements"],
  ["hp-07", "Find Median from Data Stream", "Heaps", "Two Heaps", "Hard", "Advanced", "Core", 45, "find-median-from-data-stream"],

  // 12. Greedy Algorithms
  ["grd-01", "Assign Cookies", "Greedy", "Basics", "Easy", "Beginner", "Standard", 15, "assign-cookies"],
  ["grd-02", "Lemonade Change", "Greedy", "Basics", "Easy", "Beginner", "Standard", 15, "lemonade-change"],
  ["grd-03", "Jump Game", "Greedy", "Reachability", "Medium", "Intermediate", "Core", 25, "jump-game"],
  ["grd-04", "Jump Game II", "Greedy", "Reachability", "Medium", "Advanced", "Core", 30, "jump-game-ii"],
  ["grd-05", "Non-overlapping Intervals", "Greedy", "Intervals", "Medium", "Intermediate", "Core", 30, "non-overlapping-intervals"],
  ["grd-06", "Insert Interval", "Greedy", "Intervals", "Medium", "Intermediate", "Core", 30, "insert-interval"],
  ["grd-07", "Candy", "Greedy", "Two Pass Greedy", "Hard", "Advanced", "Core", 40, "candy"],
  ["grd-08", "Valid Parenthesis String", "Greedy", "Range Tracking", "Medium", "Intermediate", "Standard", 30, "valid-parenthesis-string"],

  // 13. Binary Trees
  ["bt-01", "Binary Tree Preorder Traversal", "Binary Trees", "Traversals", "Easy", "Beginner", "Core", 15, "binary-tree-preorder-traversal"],
  ["bt-02", "Binary Tree Inorder Traversal", "Binary Trees", "Traversals", "Easy", "Beginner", "Core", 15, "binary-tree-inorder-traversal"],
  ["bt-03", "Binary Tree Level Order Traversal", "Binary Trees", "Traversals", "Medium", "Intermediate", "Core", 25, "binary-tree-level-order-traversal"],
  ["bt-04", "Maximum Depth of Binary Tree", "Binary Trees", "Height & Diameter", "Easy", "Beginner", "Core", 15, "maximum-depth-of-binary-tree"],
  ["bt-05", "Balanced Binary Tree", "Binary Trees", "Height & Diameter", "Easy", "Intermediate", "Core", 20, "balanced-binary-tree"],
  ["bt-06", "Diameter of Binary Tree", "Binary Trees", "Height & Diameter", "Easy", "Intermediate", "Core", 25, "diameter-of-binary-tree"],
  ["bt-07", "Binary Tree Maximum Path Sum", "Binary Trees", "Hard Tree DP", "Hard", "Advanced", "Core", 45, "binary-tree-maximum-path-sum"],
  ["bt-08", "Same Tree", "Binary Trees", "Properties", "Easy", "Beginner", "Standard", 15, "same-tree"],
  ["bt-09", "Binary Tree Zigzag Level Order Traversal", "Binary Trees", "Traversals", "Medium", "Intermediate", "Core", 25, "binary-tree-zigzag-level-order-traversal"],
  ["bt-10", "Vertical Order Traversal of a Binary Tree", "Binary Trees", "Hard Traversals", "Hard", "Advanced", "Core", 40, "vertical-order-traversal-of-a-binary-tree"],
  ["bt-11", "Binary Tree Right Side View", "Binary Trees", "Views", "Medium", "Intermediate", "Core", 25, "binary-tree-right-side-view"],
  ["bt-12", "Symmetric Tree", "Binary Trees", "Properties", "Easy", "Beginner", "Standard", 20, "symmetric-tree"],
  ["bt-13", "Lowest Common Ancestor of a Binary Tree", "Binary Trees", "LCA & Distance", "Medium", "Advanced", "Core", 30, "lowest-common-ancestor-of-a-binary-tree"],
  ["bt-14", "Maximum Width of Binary Tree", "Binary Trees", "Indexing", "Medium", "Advanced", "Core", 35, "maximum-width-of-binary-tree"],
  ["bt-15", "All Nodes Distance K in Binary Tree", "Binary Trees", "Parent Pointers", "Medium", "Advanced", "Core", 35, "all-nodes-distance-k-in-binary-tree"],
  ["bt-16", "Construct Binary Tree from Preorder and Inorder", "Binary Trees", "Construction", "Medium", "Intermediate", "Core", 35, "construct-binary-tree-from-preorder-and-inorder-traversal"],
  ["bt-17", "Serialize and Deserialize Binary Tree", "Binary Trees", "Hard Tree", "Hard", "Advanced", "Core", 45, "serialize-and-deserialize-binary-tree"],
  ["bt-18", "Flatten Binary Tree to Linked List (Morris)", "Binary Trees", "Morris Traversal", "Medium", "Advanced", "Standard", 35, "flatten-binary-tree-to-linked-list"],

  // 14. Binary Search Trees
  ["bst-01", "Search in a Binary Search Tree", "Binary Search Trees", "Basics", "Easy", "Beginner", "Standard", 15, "search-in-a-binary-search-tree"],
  ["bst-02", "Insert into a Binary Search Tree", "Binary Search Trees", "Basics", "Medium", "Beginner", "Standard", 20, "insert-into-a-binary-search-tree"],
  ["bst-03", "Delete Node in a BST", "Binary Search Trees", "Modification", "Medium", "Intermediate", "Core", 35, "delete-node-in-a-bst"],
  ["bst-04", "Kth Smallest Element in a BST", "Binary Search Trees", "Inorder Property", "Medium", "Intermediate", "Core", 25, "kth-smallest-element-in-a-bst"],
  ["bst-05", "Validate Binary Search Tree", "Binary Search Trees", "Range Check", "Medium", "Intermediate", "Core", 25, "validate-binary-search-tree"],
  ["bst-06", "Lowest Common Ancestor of a BST", "Binary Search Trees", "LCA", "Medium", "Intermediate", "Core", 20, "lowest-common-ancestor-of-a-binary-search-tree"],
  ["bst-07", "Construct BST from Preorder Traversal", "Binary Search Trees", "Construction", "Medium", "Intermediate", "Standard", 30, "construct-binary-search-tree-from-preorder-traversal"],
  ["bst-08", "Binary Search Tree Iterator", "Binary Search Trees", "Design", "Medium", "Advanced", "Core", 30, "binary-search-tree-iterator"],
  ["bst-09", "Recover Binary Search Tree", "Binary Search Trees", "Hard BST", "Medium", "Advanced", "Standard", 35, "recover-binary-search-tree"],

  // 15. Graphs
  ["gr-01", "Number of Provinces", "Graphs", "BFS / DFS", "Medium", "Intermediate", "Core", 25, "number-of-provinces"],
  ["gr-02", "Number of Islands", "Graphs", "Grid BFS / DFS", "Medium", "Intermediate", "Core", 25, "number-of-islands"],
  ["gr-03", "Rotting Oranges", "Graphs", "Multi-source BFS", "Medium", "Intermediate", "Core", 30, "rotting-oranges"],
  ["gr-04", "Flood Fill", "Graphs", "Grid DFS", "Easy", "Beginner", "Standard", 20, "flood-fill"],
  ["gr-05", "01 Matrix", "Graphs", "Multi-source BFS", "Medium", "Intermediate", "Core", 30, "01-matrix"],
  ["gr-06", "Surrounded Regions", "Graphs", "Boundary DFS", "Medium", "Intermediate", "Standard", 30, "surrounded-regions"],
  ["gr-07", "Word Ladder", "Graphs", "Shortest Path BFS", "Hard", "Advanced", "Core", 45, "word-ladder"],
  ["gr-08", "Is Graph Bipartite?", "Graphs", "Graph Coloring", "Medium", "Intermediate", "Core", 30, "is-graph-bipartite"],
  ["gr-09", "Course Schedule (Cycle Detection / Kahn's)", "Graphs", "Topological Sort", "Medium", "Intermediate", "Core", 30, "course-schedule"],
  ["gr-10", "Course Schedule II", "Graphs", "Topological Sort", "Medium", "Intermediate", "Core", 30, "course-schedule-ii"],
  ["gr-11", "Find Eventual Safe States", "Graphs", "Topological Sort", "Medium", "Advanced", "Standard", 35, "find-eventual-safe-states"],
  ["gr-12", "Shortest Path in Binary Matrix", "Graphs", "Shortest Path", "Medium", "Intermediate", "Standard", 30, "shortest-path-in-binary-matrix"],
  ["gr-13", "Path With Minimum Effort (Dijkstra)", "Graphs", "Dijkstra", "Medium", "Advanced", "Core", 40, "path-with-minimum-effort"],
  ["gr-14", "Cheapest Flights Within K Stops", "Graphs", "Dijkstra / Bellman-Ford", "Medium", "Advanced", "Core", 40, "cheapest-flights-within-k-stops"],
  ["gr-15", "Network Delay Time", "Graphs", "Dijkstra", "Medium", "Intermediate", "Core", 30, "network-delay-time"],
  ["gr-16", "Number of Ways to Arrive at Destination", "Graphs", "Dijkstra + Counting", "Medium", "Advanced", "DeepDive", 40, "number-of-ways-to-arrive-at-destination"],
  ["gr-17", "Number of Operations to Make Network Connected (DSU)", "Graphs", "Disjoint Set Union", "Medium", "Advanced", "Core", 35, "number-of-operations-to-make-network-connected"],
  ["gr-18", "Accounts Merge (DSU)", "Graphs", "Disjoint Set Union", "Medium", "Advanced", "Core", 40, "accounts-merge"],
  ["gr-19", "Most Stones Removed with Same Row or Column", "Graphs", "Disjoint Set Union", "Medium", "Advanced", "Standard", 35, "most-stones-removed-with-same-row-or-column"],
  ["gr-20", "Making A Large Island", "Graphs", "Hard DSU", "Hard", "Advanced", "DeepDive", 45, "making-a-large-island"],
  ["gr-21", "Critical Connections in a Network (Tarjan's Bridges)", "Graphs", "Bridges / SCC", "Hard", "Advanced", "Core", 50, "critical-connections-in-a-network"],

  // 16. Dynamic Programming
  ["dp-01", "Climbing Stairs", "Dynamic Programming", "1D DP", "Easy", "Beginner", "Core", 15, "climbing-stairs"],
  ["dp-02", "House Robber", "Dynamic Programming", "1D DP", "Medium", "Intermediate", "Core", 25, "house-robber"],
  ["dp-03", "House Robber II", "Dynamic Programming", "1D DP", "Medium", "Intermediate", "Standard", 25, "house-robber-ii"],
  ["dp-04", "Unique Paths", "Dynamic Programming", "Grid DP", "Medium", "Intermediate", "Core", 25, "unique-paths"],
  ["dp-05", "Unique Paths II", "Dynamic Programming", "Grid DP", "Medium", "Intermediate", "Standard", 25, "unique-paths-ii"],
  ["dp-06", "Minimum Path Sum", "Dynamic Programming", "Grid DP", "Medium", "Intermediate", "Core", 25, "minimum-path-sum"],
  ["dp-07", "Triangle", "Dynamic Programming", "Grid DP", "Medium", "Intermediate", "Standard", 25, "triangle"],
  ["dp-08", "Minimum Falling Path Sum", "Dynamic Programming", "Grid DP", "Medium", "Intermediate", "Standard", 30, "minimum-falling-path-sum"],
  ["dp-09", "Cherry Pickup II", "Dynamic Programming", "3D Grid DP", "Hard", "Advanced", "DeepDive", 45, "cherry-pickup-ii"],
  ["dp-10", "Partition Equal Subset Sum", "Dynamic Programming", "DP on Subsequences", "Medium", "Intermediate", "Core", 35, "partition-equal-subset-sum"],
  ["dp-11", "Coin Change", "Dynamic Programming", "DP on Subsequences", "Medium", "Intermediate", "Core", 35, "coin-change"],
  ["dp-12", "Coin Change II", "Dynamic Programming", "DP on Subsequences", "Medium", "Intermediate", "Core", 35, "coin-change-ii"],
  ["dp-13", "Target Sum", "Dynamic Programming", "DP on Subsequences", "Medium", "Intermediate", "Standard", 35, "target-sum"],
  ["dp-14", "Longest Common Subsequence", "Dynamic Programming", "DP on Strings", "Medium", "Intermediate", "Core", 35, "longest-common-subsequence"],
  ["dp-15", "Longest Palindromic Subsequence", "Dynamic Programming", "DP on Strings", "Medium", "Intermediate", "Standard", 30, "longest-palindromic-subsequence"],
  ["dp-16", "Minimum Insertion Steps to Make a String Palindrome", "Dynamic Programming", "DP on Strings", "Hard", "Advanced", "Standard", 35, "minimum-insertion-steps-to-make-a-string-palindrome"],
  ["dp-17", "Distinct Subsequences", "Dynamic Programming", "DP on Strings", "Hard", "Advanced", "Core", 45, "distinct-subsequences"],
  ["dp-18", "Edit Distance", "Dynamic Programming", "DP on Strings", "Medium", "Advanced", "Core", 40, "edit-distance"],
  ["dp-19", "Wildcard Matching", "Dynamic Programming", "DP on Strings", "Hard", "Advanced", "DeepDive", 45, "wildcard-matching"],
  ["dp-20", "Best Time to Buy and Sell Stock II", "Dynamic Programming", "DP on Stocks", "Medium", "Intermediate", "Core", 25, "best-time-to-buy-and-sell-stock-ii"],
  ["dp-21", "Best Time to Buy and Sell Stock III", "Dynamic Programming", "DP on Stocks", "Hard", "Advanced", "Core", 40, "best-time-to-buy-and-sell-stock-iii"],
  ["dp-22", "Best Time to Buy and Sell Stock with Cooldown", "Dynamic Programming", "DP on Stocks", "Medium", "Advanced", "Standard", 35, "best-time-to-buy-and-sell-stock-with-cooldown"],
  ["dp-23", "Longest Increasing Subsequence", "Dynamic Programming", "DP on LIS", "Medium", "Advanced", "Core", 35, "longest-increasing-subsequence"],
  ["dp-24", "Largest Divisible Subset", "Dynamic Programming", "DP on LIS", "Medium", "Advanced", "Standard", 35, "largest-divisible-subset"],
  ["dp-25", "Number of Longest Increasing Subsequence", "Dynamic Programming", "DP on LIS", "Medium", "Advanced", "DeepDive", 40, "number-of-longest-increasing-subsequence"],
  ["dp-26", "Minimum Cost to Cut a Stick", "Dynamic Programming", "Partition DP (MCM)", "Hard", "Advanced", "Core", 45, "minimum-cost-to-cut-a-stick"],
  ["dp-27", "Burst Balloons", "Dynamic Programming", "Partition DP (MCM)", "Hard", "Advanced", "Core", 50, "burst-balloons"],
  ["dp-28", "Palindrome Partitioning II", "Dynamic Programming", "Partition DP (MCM)", "Hard", "Advanced", "Standard", 40, "palindrome-partitioning-ii"],

  // 17. Tries
  ["tr-01", "Implement Trie (Prefix Tree)", "Tries", "Trie Basics", "Medium", "Intermediate", "Core", 30, "implement-trie-prefix-tree"],
  ["tr-02", "Word Search II", "Tries", "Trie + Backtracking", "Hard", "Advanced", "Core", 50, "word-search-ii"],
  ["tr-03", "Maximum XOR of Two Numbers in an Array", "Tries", "Bitwise Trie", "Medium", "Advanced", "Core", 40, "maximum-xor-of-two-numbers-in-an-array"],
  ["tr-04", "Maximum XOR With an Element From Array", "Tries", "Offline Queries + Trie", "Hard", "Advanced", "DeepDive", 45, "maximum-xor-with-an-element-from-array"],
];

export const DSA_PROBLEMS: DsaProblem[] = RAW_PROBLEMS.map((raw, index) => ({
  id: raw[0],
  order: index + 1,
  title: raw[1],
  topic: raw[2],
  subtopic: raw[3],
  difficulty: raw[4],
  levelTier: raw[5],
  priority: raw[6],
  estimatedMinutes: raw[7],
  practiceUrl: toUrl(raw[8]),
}));

export const DSA_PROBLEM_MAP: Record<string, DsaProblem> = Object.fromEntries(
  DSA_PROBLEMS.map((p) => [p.id, p])
);

export const DSA_TOPICS: string[] = Array.from(
  new Set(DSA_PROBLEMS.map((p) => p.topic))
);
