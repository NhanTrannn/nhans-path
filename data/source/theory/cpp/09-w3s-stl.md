---
tags: [cpp, w3schools, stl, containers, iterators, algorithms]
---

# W3Schools C++ (3): data structures and the STL

## Theory

Follows the W3Schools C++ tutorial, chapter *C++ Data Structures* (and the `<vector>` / `<algorithm>` references). Lab: `cpp/33_containers`.

### The STL
- The Standard Template Library has three parts: **containers** (store data), **iterators** (access the elements), **algorithms** (sort, search, …, on iterator ranges). Containers are templates: `vector<int>`, `map<string, int>`.
- Each container has its own header: `<vector>`, `<list>`, `<stack>`, `<queue>` (also `priority_queue`), `<deque>`, `<set>`, `<map>`; algorithms in `<algorithm>` (and `<numeric>` for `accumulate`).

| Container | Ordered? | Duplicates | Access | Typical use |
| --- | --- | --- | --- | --- |
| `vector` | insertion order | yes | `[i]`, `.at(i)`, fast at the end | default choice, dynamic array |
| `list` | insertion order | yes | no index; front/back, iterate | insert/erase in the middle |
| `stack` | LIFO | yes | `top()` only | undo, recursion, parsing |
| `queue` | FIFO | yes | `front()`, `back()` | tasks in arrival order |
| `deque` | insertion order | yes | `[i]`, both ends fast | double-ended queue |
| `set` | sorted | **no** | iterate, `count`, `find` | unique sorted values |
| `map` | sorted by key | **no** duplicate keys | `[key]`, `.at(key)` | key → value lookup |

### vector
- `vector<string> cars = {"Volvo", "BMW", "Ford"};` — a resizable array. `cars[0]` (no check), `cars.at(0)` (throws `out_of_range`), `front()`, `back()`.
- `push_back(x)` adds at the end, `pop_back()` removes the last element, `size()`, `empty()`, `clear()`, `insert(it, x)`, `erase(it)`.
- Loop: `for (int i = 0; i < cars.size(); i++)`, or `for (string car : cars)`.
- Elements are contiguous; adding past the capacity reallocates (old iterators/pointers become invalid). Inserting at the front/middle is slow (shifts elements).

### list
- A doubly linked list: `push_front`, `push_back`, `pop_front`, `pop_back`, `front()`, `back()`, `size()`, `empty()`.
- **No** `[]` or `.at()` — you must iterate. Inserting/erasing anywhere is fast once you have an iterator, and other iterators stay valid. Sort with `l.sort()` (`std::sort` needs random access).

### stack and queue (container adapters)
- `stack<string> s;` — `push(x)` adds on top, `top()` reads the top, `pop()` removes it (returns nothing), `size()`, `empty()`. Last In, First Out.
- `queue<string> q;` — `push(x)` adds at the back, `front()` the oldest element, `back()` the newest, `pop()` removes the front. First In, First Out.
- Adapters have no iterators: you cannot loop over them with a range-for and cannot access elements by index. You also cannot initialize them with a list `{...}` in the W3Schools style; push the elements one by one.

### deque
- "Double-ended queue": `push_front`, `push_back`, `pop_front`, `pop_back`, `front()`, `back()`, and indexing `[i]` / `.at(i)`. Unlike a list it supports random access; unlike a vector, adding at the front is fast.

### set
- `set<string> cars = {"Volvo", "BMW", "Ford", "BMW"};` → stored **sorted** and **unique**: BMW Ford Volvo.
- `insert(x)` (ignored if already present; returns `pair<iterator, bool>`), `erase(x)`, `count(x)` (0 or 1), `find(x)`, `size()`, `empty()`, `clear()`.
- Elements cannot be changed in place (they are keys). Descending order: `set<int, greater<int>>`. `multiset` allows duplicates, `unordered_set` is hashed and unsorted.

### map
- `map<string, int> people = {{"John", 32}, {"Adele", 45}};` — key/value pairs sorted by key, unique keys.
- `people["John"]` reads or **creates**: a missing key is inserted with a default value (0, ""), so `m[key]` can grow the map. `people.at("John")` throws `out_of_range` if missing. `insert({"Bo", 20})` does not overwrite an existing key; `m[key] = v` does.
- `erase(key)`, `count(key)`, `find(key)`, `size()`, `empty()`. Loop: `for (auto p : people) cout << p.first << p.second;` (or `auto [name, age]` in C++17).
- Descending keys: `map<string, int, greater<string>>`. `unordered_map` is hashed (average O(1)), `map` is a balanced tree (O(log n)).

### Iterators
- An iterator points to an element: `vector<string>::iterator it;` (or `auto it`). `begin()` → the first element, `end()` → **one past the last** (never dereference it). `*it` reads the element, `++it` moves on.
- Loop: `for (auto it = v.begin(); it != v.end(); ++it) cout << *it;`. Reverse: `rbegin()`/`rend()`. For a map, `it->first` / `it->second`.
- Erasing while iterating: `it = v.erase(it);` (erase returns the next valid iterator); do not `++it` after an erase.
- Iterators make algorithms container-independent: the same `find`/`sort` works on any range `[first, last)`.

### Algorithms (`<algorithm>`)
- `sort(v.begin(), v.end());` ascending; `sort(v.rbegin(), v.rend());` or `sort(..., greater<int>())` descending; sort part of a range: `sort(v.begin() + 1, v.end())`.
- `find(first, last, value)` → an iterator to the element or `last` if not found. `binary_search` (on a **sorted** range) → `bool`. `upper_bound` / `lower_bound` on sorted ranges.
- `min_element` / `max_element` → iterators (dereference them). `count`, `count_if`, `reverse`, `fill`, `copy`, `replace`, `for_each`, `transform`, `accumulate` (`<numeric>`).
- `remove(first, last, v)` does not shrink the container; combine with `erase` (erase-remove idiom).

## Quiz

### What are the three main components of the STL described by W3Schools? {#cpp-w3s-stl-001}
- [x] Containers, iterators and algorithms
- [ ] Classes, objects and methods
- [ ] Arrays, pointers and references
- [ ] Streams, files and strings
> Containers store the data, iterators access it, algorithms process ranges of iterators.

### Which header do you need for `std::vector`? {#cpp-w3s-stl-002}
- [ ] `<array>`
- [x] `<vector>`
- [ ] `<list>`
- [ ] `<stl>`
> Every container has its own header; there is no `<stl>` header.

### What does this print? {#cpp-w3s-stl-003}
```cpp
vector<string> cars = {"Volvo", "BMW", "Ford"};
cars.push_back("Tesla");
cars.pop_back();
cars.pop_back();
cout << cars.back() << " " << cars.size();
```
- [ ] Tesla 4
- [x] BMW 2
- [ ] Ford 3
- [ ] Volvo 1
> push_back adds Tesla, the two pop_backs remove Tesla then Ford, leaving Volvo BMW.

### What is the difference between `v[10]` and `v.at(10)` on a vector of 3 elements? {#cpp-w3s-stl-004}
- [x] `v[10]` is undefined behavior, `v.at(10)` throws `std::out_of_range`
- [ ] Both throw `std::out_of_range`
- [ ] Both return 0
- [ ] `v[10]` resizes the vector, `v.at(10)` throws
> Only `.at()` checks the index.

### Which operation does `std::list` NOT support? {#cpp-w3s-stl-005}
- [ ] `push_front`
- [ ] `pop_back`
- [x] Accessing an element by index with `[]`
- [ ] Iterating with a range-based for loop
> A list is a linked list; reaching the n-th element requires walking the nodes, so there is no `[]`.

### Which container is the best fit when you insert and erase elements in the middle very often? {#cpp-w3s-stl-006}
- [ ] `vector`
- [x] `list`
- [ ] `stack`
- [ ] `array`
> Inserting into a list only relinks nodes; a vector must shift all later elements.

### What does this print? {#cpp-w3s-stl-007}
```cpp
stack<int> s;
s.push(1); s.push(2); s.push(3);
s.pop();
cout << s.top();
```
- [ ] 1
- [x] 2
- [ ] 3
- [ ] A compile error: pop() returns the element
> LIFO: 3 is on top, pop removes it, so the top is now 2. `pop()` returns `void`.

### What does this print? {#cpp-w3s-stl-008}
```cpp
queue<string> q;
q.push("A"); q.push("B"); q.push("C");
q.pop();
cout << q.front() << q.back();
```
- [ ] AC
- [x] BC
- [ ] CB
- [ ] AB
> FIFO: pop removes the oldest element (A). front is B, back is C.

### Which statement about `stack` and `queue` is TRUE? {#cpp-w3s-stl-009}
- [ ] You can access any element with `[]`
- [x] They are container adapters with no iterators, so you cannot loop over them with a range-for
- [ ] `pop()` returns the removed element
- [ ] They are always sorted
> Adapters restrict access to the top (stack) or the two ends (queue).

### Which container supports both `push_front` and indexing with `[]`? {#cpp-w3s-stl-010}
- [ ] `vector`
- [ ] `list`
- [x] `deque`
- [ ] `stack`
> A deque supports fast insertion at both ends and random access.

### What does this print? {#cpp-w3s-stl-011}
```cpp
set<string> cars = {"Volvo", "BMW", "Ford", "BMW", "Mazda"};
for (string c : cars) cout << c << " ";
```
- [ ] Volvo BMW Ford BMW Mazda
- [ ] Volvo BMW Ford Mazda
- [x] BMW Ford Mazda Volvo
- [ ] Volvo Mazda Ford BMW
> A set stores unique elements in sorted order.

### How do you make a `set<int>` sorted in descending order? {#cpp-w3s-stl-012}
- [ ] `set<int> s(descending);`
- [x] `set<int, greater<int>> s;`
- [ ] Call `s.sort(greater<int>())`
- [ ] `set<int> s; reverse(s.begin(), s.end());`
> The second template parameter is the comparison. A set has no sort method, and its elements cannot be reordered.

### What does `s.count(x)` return for a `set`? {#cpp-w3s-stl-013}
- [ ] The number of elements in the set
- [x] 1 if x is in the set, 0 otherwise
- [ ] The index of x
- [ ] An iterator to x
> A set has unique elements, so count is 0 or 1 (`multiset::count` can be larger).

### `map<string, int> m = {{"John", 32}};` — what happens with `cout << m["Bo"];`? {#cpp-w3s-stl-014}
- [ ] It throws `out_of_range`
- [x] It prints 0 and inserts the key "Bo" into the map
- [ ] It prints 0 and does not modify the map
- [ ] A compile error
> `operator[]` inserts a value-initialized element when the key is missing. Use `count`/`find`/`at` to look up without inserting.

### What does this print? {#cpp-w3s-stl-015}
```cpp
map<string, int> m = {{"John", 32}};
m.insert({"John", 40});
m["Adele"] = 45;
m["John"] = 33;
cout << m["John"] << " " << m.size();
```
- [ ] 40 2
- [x] 33 2
- [ ] 32 3
- [ ] 33 3
> `insert` does not overwrite an existing key; `m[key] = v` does. Keys are unique, so the size is 2.

### In which order does a `std::map<string, int>` iterate over its elements? {#cpp-w3s-stl-016}
- [ ] Insertion order
- [x] Sorted by key
- [ ] Sorted by value
- [ ] Unspecified
> `map` is a sorted (tree-based) container. `unordered_map` has no defined order.

### For an iterator `it` over a `map<string, int>`, how do you get the key and the value? {#cpp-w3s-stl-017}
- [ ] `it.key` and `it.value`
- [x] `it->first` and `it->second`
- [ ] `*it[0]` and `*it[1]`
- [ ] `it.first()` and `it.second()`
> A map's element is a `pair<const Key, Value>`.

### Where does `v.end()` point? {#cpp-w3s-stl-018}
- [ ] To the last element
- [x] One past the last element
- [ ] To the first element
- [ ] To nullptr
> The half-open range `[begin, end)`; dereferencing `end()` is undefined behavior.

### Which loop prints a vector in reverse? {#cpp-w3s-stl-019}
- [ ] `for (auto it = v.end(); it != v.begin(); ++it)`
- [x] `for (auto it = v.rbegin(); it != v.rend(); ++it)`
- [ ] `for (auto it = v.begin(); it != v.end(); --it)`
- [ ] `for (auto it = v.rend(); it != v.rbegin(); ++it)`
> Reverse iterators start at the last element and `++` moves backwards.

### What is the correct way to erase elements while iterating? {#cpp-w3s-stl-020}
- [ ] `for (auto it = v.begin(); it != v.end(); ++it) if (*it == 3) v.erase(it);`
- [x] `for (auto it = v.begin(); it != v.end(); ) { if (*it == 3) it = v.erase(it); else ++it; }`
- [ ] `for (int x : v) if (x == 3) v.erase(x);`
- [ ] You cannot erase from a vector while iterating
> `erase` invalidates the erased iterator and returns the next valid one.

### `find(v.begin(), v.end(), 99)` and 99 is not in v. What is returned? {#cpp-w3s-stl-021}
- [ ] -1
- [ ] nullptr
- [x] `v.end()`
- [ ] It throws an exception
> Algorithms signal "not found" with the end of the range.

### Which call sorts a vector in descending order? {#cpp-w3s-stl-022}
- [ ] `sort(v.begin(), v.end());`
- [x] `sort(v.rbegin(), v.rend());`
- [ ] `sort(v.end(), v.begin());`
- [ ] `v.sort(desc);`
> Sorting the reverse range ascending gives descending order. `sort(v.begin(), v.end(), greater<int>())` also works.

### What does `sort(v.begin() + 1, v.end());` do on `{5, 3, 4, 1}`? {#cpp-w3s-stl-023}
- [ ] `{1, 3, 4, 5}`
- [x] `{5, 1, 3, 4}`
- [ ] `{3, 4, 5, 1}`
- [ ] A compile error
> Only the range starting at the second element is sorted; the first element stays 5.

### What must be true before using `binary_search`? {#cpp-w3s-stl-024}
- [ ] The container must be a `set`
- [x] The range must be sorted
- [ ] The range must contain no duplicates
- [ ] Nothing
> Binary search halves a sorted range; on unsorted data the result is meaningless.

### What does `max_element(v.begin(), v.end())` return? {#cpp-w3s-stl-025}
- [ ] The largest value
- [x] An iterator to the largest element (use `*` to get the value)
- [ ] The index of the largest element
- [ ] A bool
> `*max_element(...)` gives the value; `max_element(...) - v.begin()` gives the index.

### Why can't you call `std::sort(l.begin(), l.end())` on a `std::list`? {#cpp-w3s-stl-026}
- [ ] Lists cannot hold comparable types
- [x] `std::sort` needs random-access iterators; a list only has bidirectional iterators — use `l.sort()`
- [ ] `std::sort` only works on arrays
- [ ] Lists are always sorted
> Containers without random access provide their own member `sort`.
