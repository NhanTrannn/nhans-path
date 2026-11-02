---
tags: [cpp, w3schools, types, arrays, structs, pointers, functions]
---

# W3Schools C++ (1): basics, arrays, structs, pointers, functions

## Theory

Follows the W3Schools C++ tutorial (https://www.w3schools.com/cpp/), chapters *C++ Tutorial* and *C++ Functions*. Labs: `cpp/30_struct_memory`, `cpp/34_namespaces_scope`.

### Syntax and output
- Minimal program: `#include <iostream>`, `using namespace std;`, `int main() { cout << "Hello World!"; return 0; }`. Every statement ends with `;`. C++ ignores whitespace; one statement may span several lines.
- `cout << ` prints; several `<<` can be chained. `cout` does **not** add a newline: use `"\n"` or `endl` (`endl` also flushes the buffer).
- Escape sequences: `\n` newline, `\t` tab, `\\` backslash, `\"` double quote, `\'` single quote.
- Comments: `// single line`, `/* multi-line */`.

### Variables, identifiers, constants
- Declaration: `type name = value;`. Several at once: `int x = 5, y = 6, z = 50;`, or the same value: `int x, y, z; x = y = z = 50;`.
- Identifiers: letters, digits and `_`; must start with a letter or `_`; case-sensitive (`myVar` ≠ `myvar`); no spaces; reserved words (`int`, `class`, …) are not allowed.
- `const int minutesPerHour = 60;` — read-only, **must** be initialized when declared.
- User input: `cin >> x;` reads one whitespace-separated value; `getline(cin, s);` reads a whole line.

### Data types and `auto`
| Type | Size (typical) | Notes |
| --- | --- | --- |
| `bool` | 1 byte | `true`/`false`, prints as `1`/`0` (use `boolalpha` to print words) |
| `char` | 1 byte | one character in single quotes, `'A'`; `char c = 65;` prints `A` |
| `int` | 4 bytes | whole numbers |
| `float` | 4 bytes | ~6–7 decimal digits, literal suffix `f` |
| `double` | 8 bytes | ~15 decimal digits, the default for `3.14` |
| `string` | — | not a fundamental type; a class in `<string>` |

- Scientific notation: `float f = 35e3; double d = 12E4;`.
- `auto x = 5;` deduces the type from the initializer (C++11): `5` → `int`, `5.0` → `double`, `'a'` → `char`, `"hi"` → `const char*` (not `string`!), `true` → `bool`. A variable declared with `auto` **must** be initialized and keeps that type.

### Operators
- Arithmetic `+ - * / % ++ --`; integer division truncates (`5 / 2 == 2`); `%` needs integers.
- Assignment `= += -= *= /= %= &= |= ^= >>= <<=`.
- Comparison `== != > < >= <=` returns `bool` (prints 1/0). Logical `&&`, `||`, `!` with short-circuit evaluation.
- Precedence (high → low): `()` → `* / %` → `+ -` → `< <= > >=` → `== !=` → `&&` → `||` → `=`. When in doubt, use parentheses.

### Strings (`<string>`)
- Concatenation with `+` or `.append()`. `"Hello " + "World"` (two literals) does **not** compile; at least one side must be a `string`.
- Numbers and strings: `"10" + "20"` concatenation of strings gives `"1020"`; `10 + 20` is `30`. Adding a number to a `string` with `+` does not compile (use `to_string`).
- Length: `.length()` or `.size()` (same thing). Access: `s[0]`, `s.at(0)` (checked), `s.front()`, `s.back()`; modify with `s[0] = 'J'`.
- `cin >> s` stops at the first space; use `getline(cin, s)` for a full name.
- "Omitting namespace": without `using namespace std;` you write `std::string`, `std::cout`.
- C-style strings: `char greeting[] = "Hello";` — a `char` array ending with `'\0'` (6 bytes for 5 letters). Functions in `<cstring>`: `strlen`, `strcpy`, `strcat`, `strcmp`.

### Math (`<cmath>`)
- `max(x, y)`, `min(x, y)` (from `<algorithm>`/`<iostream>`), `sqrt`, `cbrt`, `pow(x, y)` (returns a double), `abs`, `fabs`, `round` (halfway away from zero: `round(2.5) == 3`, `round(-2.5) == -3`), `ceil` (up), `floor` (down), `trunc` (toward zero), `log` (natural), `log10`, `exp`, `sin/cos/tan` (radians), `hypot`, `fmod`.

### Booleans, conditions, switch
- A boolean expression returns 1 (true) or 0 (false). Any non-zero number is true in a condition.
- `if / else if / else`; short-hand: `variable = (condition) ? expressionTrue : expressionFalse;`.
- `switch (expression) { case 1: ...; break; default: ...; }` — the expression must be an integer, `char` or `enum` (not `string`, not `double`). Without `break`, execution falls through to the next case. `default` runs when no case matches, and needs no `break` if it is last.

### Loops, break, continue
- `while (cond) { }` checks first; `do { } while (cond);` runs the body at least once (note the `;`).
- `for (init; cond; step) { }`; nested loops: the inner loop runs completely for each outer iteration.
- Range-based ("foreach") loop: `for (int x : arr) { }` — `x` is a **copy**; use `int &x` to modify, `const auto &x` to read large elements without copying.
- `break` leaves the innermost loop (or `switch`); `continue` skips to the next iteration of the innermost loop.

### Arrays
- `string cars[4] = {"Volvo", "BMW", "Ford", "Mazda"};` — fixed size, index from 0. Omit the size and it is deduced: `int n[] = {1, 2, 3};`. Fewer initializers than the size → the rest are 0.
- Size: `sizeof(arr)` returns **bytes**; the element count is `sizeof(arr) / sizeof(arr[0])`. This only works on the real array, not on a pointer/parameter.
- Multidimensional: `string letters[2][4] = {{"A","B","C","D"},{"E","F","G","H"}};` — `letters[0][2]` is `"C"`. Loop with nested for loops.
- Out-of-range access is **not** checked (undefined behavior); use `std::vector` or `std::array::at` when you need checks.

### Structures and enums
- `struct { int myNum; string myString; } myStructure;` — an anonymous struct declaring a variable; `struct car { string brand; int year; };` — a named struct you can reuse: `car myCar1;`. Members are accessed with `.` (`->` through a pointer).
- A struct groups variables of **different** types (an array holds one type). In C++ `struct` members are `public` by default (`class`: `private`).
- `enum Level { LOW, MEDIUM, HIGH };` — values start at 0 and increase by 1; you can assign values (`LOW = 25`); the next unassigned one is previous + 1. Commonly used with `switch`.

### References and pointers
- A reference is an alias: `string &meal = food;` — must be initialized, cannot be null, cannot be reseated (`meal = other;` copies the value of `other` into `food`).
- `&food` (in an expression) gives the memory address (printed in hexadecimal, e.g. `0x6dfed4`).
- A pointer stores an address: `string *ptr = &food;`. `*ptr` dereferences (gets/sets the value); in a declaration `*` creates a pointer. Changing `*ptr = "Hamburger";` changes `food`.
- `nullptr` (C++11) is the null pointer; dereferencing it is undefined behavior.

### Memory management
- Stack (automatic) memory: local variables, freed automatically at the end of the scope. Heap (dynamic) memory: `new`, lives until `delete`.
- `int *p = new int(5); delete p;` and `int *arr = new int[n]; delete[] arr;` — mixing them up is undefined behavior. Forgetting `delete` = a **memory leak**; using memory after `delete` = **dangling pointer** (set it to `nullptr`).
- Use `new` when the size is only known at run time or the object must outlive its scope; prefer smart pointers (`unique_ptr`, `shared_ptr`) or containers in modern C++.

### Functions
- Declaration (prototype) `void myFunction();` before `main`, definition after it — or define before use. Calling an undeclared function is a compile error.
- Parameters vs arguments: parameters are in the definition, arguments are the values passed. Default parameter: `void f(string country = "Norway")` — default parameters must be at the **end** of the list.
- `return` sends a value back; a `void` function returns nothing.
- Pass by value (copy), by reference `void swapNums(int &x, int &y)` (modifies the caller's variables), by pointer. Passing an array: `void myFunction(int myNumbers[5])` really receives `int*` — pass the size separately. Passing a struct by value copies it; pass `const Car &` to avoid the copy, `Car &` to modify.
- Overloading: same name, different parameter types/count (`int plus(int, int)` and `double plus(double, double)`); the return type alone is not enough.
- Scope: local (inside a function/block), global (outside every function). A local with the same name **shadows** the global; `::x` reaches the global. Avoid globals, and avoid reusing names.
- Recursion: a function calling itself, with a base case to stop (`sum(k) = k + sum(k - 1)`, `sum(0) = 0`). Without a base case → infinite recursion → stack overflow.
- Lambda: `[capture](parameters) { body }`. `auto message = []() { cout << "Hi"; };` — `[x]` captures a copy, `[&x]` a reference, `[=]` everything by copy, `[&]` everything by reference. Lambdas can be passed to functions (`std::function<void()>`) and used with algorithms.

### Namespaces, random numbers
- `namespace MyNamespace { int x = 42; }` → `MyNamespace::x`. `using namespace MyNamespace;` imports every name (risk of ambiguity). Namespaces can be nested and aliased: `namespace BL = Bosch::Lab;`.
- `rand()` (`<cstdlib>`) returns 0 … `RAND_MAX` (≥ 32767). `rand() % 101` gives 0–100, `rand() % 6 + 1` gives 1–6. Without `srand(time(0))` (`<ctime>`) the sequence is the same every run. Modern C++: `<random>` (`std::mt19937`, `uniform_int_distribution`).

## Quiz

### What does this print? {#cpp-w3s-basics-001}
```cpp
cout << "Hello World!";
cout << "I am learning C++";
```
- [ ] Two lines: `Hello World!` and `I am learning C++`
- [x] `Hello World!I am learning C++` on one line
- [ ] `Hello World! I am learning C++` with a space
- [ ] A compile error: only one `cout` per statement
> `cout` does not add a newline or a space. Use `"\n"` or `endl` to break the line.

### Which variable name is valid in C++? {#cpp-w3s-basics-002}
- [ ] `2ndValue`
- [ ] `my value`
- [x] `_myValue`
- [ ] `int`
> Identifiers start with a letter or `_`, contain no spaces and cannot be keywords. `_myValue` is legal (though names starting with `_` + uppercase or `__` are reserved for the implementation).

### What happens here? {#cpp-w3s-basics-003}
```cpp
const int myNum = 15;
myNum = 10;
```
- [ ] myNum becomes 10
- [ ] myNum stays 15 silently
- [x] A compile error: assignment of a read-only variable
- [ ] Undefined behavior at run time
> `const` variables are read-only after initialization; the compiler rejects the assignment.

### Which `const` declaration is a compile error? {#cpp-w3s-basics-004}
- [ ] `const int a = 5;`
- [x] `const int b;`
- [ ] `const double PI = 3.14159;`
- [ ] `const char c = 'x';`
> A `const` variable must be initialized when it is declared.

### What does `int x, y, z; x = y = z = 50; cout << x + y + z;` print? {#cpp-w3s-basics-005}
- [ ] 50
- [x] 150
- [ ] Garbage, only z is assigned
- [ ] A compile error
> Assignment is right-associative and returns the assigned value: z = 50, then y = 50, then x = 50.

### What type does `auto d = "hi";` deduce? {#cpp-w3s-basics-006}
- [ ] `std::string`
- [x] `const char*`
- [ ] `char[3]`
- [ ] `char`
> A string literal is an array `const char[3]` that decays to `const char*` with `auto`. Write `auto d = string("hi");` or `"hi"s` (C++14) for a `std::string`.

### Which `auto` declaration is a compile error? {#cpp-w3s-basics-007}
- [ ] `auto a = 3.5f;`
- [ ] `auto b = true;`
- [x] `auto c;`
- [ ] `auto e = 'x';`
> `auto` needs an initializer to deduce the type from.

### What does `char c = 65; cout << c;` print? {#cpp-w3s-basics-008}
- [ ] 65
- [x] A
- [ ] 6
- [ ] A compile error
> A `char` stores a number, but `cout` prints it as the character with that ASCII code (65 = 'A').

### What does `bool b = 5 > 3; cout << b;` print? {#cpp-w3s-basics-009}
- [ ] true
- [x] 1
- [ ] 5
- [ ] yes
> `cout` prints `bool` as 1/0 unless you use `cout << boolalpha`.

### What is the result of `"10" + "20"` with two `std::string` variables `string x = "10", y = "20";` and `x + y`? {#cpp-w3s-basics-010}
- [ ] 30
- [x] "1020"
- [ ] A compile error
- [ ] "30"
> `+` on strings concatenates. With `int`s 10 + 20 would be 30.

### Which line does NOT compile? {#cpp-w3s-basics-011}
- [ ] `string s = string("Hello ") + "World";`
- [x] `string s = "Hello " + "World";`
- [ ] `string s = "Hello "; s += "World";`
- [ ] `string s = "Hello "; s.append("World");`
> Two string literals are `const char*` pointers; you cannot add two pointers. At least one operand must be a `std::string`.

### For `string txt = "ABCDEF";`, what are `txt.length()` and `txt[txt.length() - 1]`? {#cpp-w3s-basics-012}
- [ ] 7 and 'F'
- [x] 6 and 'F'
- [ ] 6 and '\0'
- [ ] 5 and 'E'
> `length()` (same as `size()`) counts the characters without a terminator; the last index is length − 1.

### The user types `John Doe` and Enter. What is `name` after `cin >> name;`? {#cpp-w3s-basics-013}
- [x] "John"
- [ ] "John Doe"
- [ ] "Doe"
- [ ] An empty string
> `>>` stops at whitespace. Use `getline(cin, name)` to read the full line.

### What do `round(-2.5)`, `ceil(-1.5)` and `floor(-1.5)` return? {#cpp-w3s-basics-014}
- [ ] -2, -2, -1
- [x] -3, -1, -2
- [ ] -2, -1, -2
- [ ] -3, -2, -1
> `round` sends halfway cases away from zero; `ceil` rounds up (toward +∞), `floor` rounds down (toward −∞).

### What does `cout << pow(2, 3) + 5 / 2;` print? {#cpp-w3s-basics-015}
- [ ] 10.5
- [x] 10
- [ ] 8
- [ ] 11
> `pow(2, 3)` is the double 8, `5 / 2` is the integer 2 → 10 (printed without decimals).

### What does this print? {#cpp-w3s-basics-016}
```cpp
int time = 20;
string result = (time < 18) ? "Good day." : "Good evening.";
cout << result;
```
- [ ] Good day.
- [x] Good evening.
- [ ] 0
- [ ] A compile error: `?:` cannot return strings
> The ternary operator evaluates the condition (false) and returns the third operand.

### Which type can be used as a `switch` expression? {#cpp-w3s-basics-017}
- [x] `char`
- [ ] `std::string`
- [ ] `double`
- [ ] `float`
> `switch` works on integral and enum types (`int`, `char`, `bool`, `enum`); strings and floating point are not allowed.

### What does this print? {#cpp-w3s-basics-018}
```cpp
int day = 2;
switch (day) {
  case 1: cout << "Mon ";
  case 2: cout << "Tue ";
  case 3: cout << "Wed ";
  default: cout << "Other";
}
```
- [ ] Tue
- [x] Tue Wed Other
- [ ] Mon Tue Wed Other
- [ ] Other
> Without `break` the execution falls through every following case and `default`.

### How many times does `do { cout << i; i++; } while (i < 5);` print with `int i = 10;`? {#cpp-w3s-basics-019}
- [ ] 0
- [x] 1
- [ ] 5
- [ ] Infinitely
> A do/while checks the condition after the body, so the body always runs at least once.

### What does this print? {#cpp-w3s-basics-020}
```cpp
for (int i = 0; i < 10; i++) {
  if (i == 4) continue;
  if (i == 6) break;
  cout << i;
}
```
- [ ] 0123456
- [x] 01235
- [ ] 012345
- [ ] 0123
> `continue` skips 4, `break` stops before printing 6.

### `int myNumbers[5] = {10, 20, 30, 40, 50};` — what is `sizeof(myNumbers)` (4-byte int)? {#cpp-w3s-basics-021}
- [ ] 5
- [x] 20
- [ ] 8
- [ ] 4
> `sizeof` returns bytes, not elements. The element count is `sizeof(myNumbers) / sizeof(myNumbers[0])` = 5.

### What does this print? {#cpp-w3s-basics-022}
```cpp
int a[] = {1, 2, 3};
for (int x : a) x *= 10;
cout << a[0];
```
- [x] 1
- [ ] 10
- [ ] 0
- [ ] A compile error
> The foreach variable `x` is a copy. Use `for (int &x : a)` to modify the array.

### For `string letters[2][4] = {{"A","B","C","D"},{"E","F","G","H"}};`, what is `letters[1][2]`? {#cpp-w3s-basics-023}
- [ ] "C"
- [ ] "F"
- [x] "G"
- [ ] "B"
> The first index is the row (0 or 1), the second the column (0–3). Row 1 = E F G H, column 2 = G.

### What happens with `int a[3] = {1, 2, 3}; cout << a[5];`? {#cpp-w3s-basics-024}
- [ ] It prints 0
- [ ] It throws `std::out_of_range`
- [x] Undefined behavior: no bounds checking
- [ ] A compile error
> Built-in arrays are never bounds-checked. It may print garbage, crash, or seem to work.

### What is the main difference between a struct and an array? {#cpp-w3s-basics-025}
- [ ] A struct cannot be passed to functions
- [x] A struct can hold members of different types; an array holds elements of one type
- [ ] An array can hold strings, a struct cannot
- [ ] A struct is always allocated on the heap
> A structure groups related variables of different data types, accessed by name with `.`.

### What is `HIGH` in `enum Level { LOW = 25, MEDIUM, HIGH };`? {#cpp-w3s-basics-026}
- [ ] 2
- [ ] 25
- [x] 27
- [ ] 50
> An enumerator without a value is the previous one + 1: MEDIUM = 26, HIGH = 27.

### What is printed? {#cpp-w3s-basics-027}
```cpp
string food = "Pizza";
string &meal = food;
meal = "Burger";
cout << food;
```
- [ ] Pizza
- [x] Burger
- [ ] An address
- [ ] A compile error: references are read-only
> A reference is another name for the same variable: assigning through `meal` changes `food`.

### What does `cout << &food;` print for `string food = "Pizza";`? {#cpp-w3s-basics-028}
- [ ] Pizza
- [ ] P
- [x] The memory address of food (e.g. 0x7ffd5c3a)
- [ ] A compile error
> `&` in an expression is the address-of operator.

### In `string *ptr = &food; cout << *ptr;`, what do the two `*` mean? {#cpp-w3s-basics-029}
- [x] The first declares a pointer, the second dereferences it
- [ ] Both dereference
- [ ] Both declare pointers
- [ ] The first multiplies, the second dereferences
> In a declaration `*` makes a pointer type; in an expression `*ptr` reads the value at the address.

### Which pair is correct? {#cpp-w3s-basics-030}
- [ ] `int *a = new int[10]; delete a;`
- [x] `int *a = new int[10]; delete[] a;`
- [ ] `int *a = new int(10); delete[] a;`
- [ ] `int *a = new int[10]; free(a);`
> `new[]` must be released with `delete[]`, `new` with `delete`, `malloc` with `free`. Mixing them is undefined behavior.

### You call `new` in a loop but never `delete`. What is the result? {#cpp-w3s-basics-031}
- [ ] Nothing: C++ has a garbage collector
- [x] A memory leak: the heap memory stays allocated until the process exits
- [ ] A compile error
- [ ] A dangling pointer
> C++ has no garbage collector. Use RAII (smart pointers, containers) to free memory automatically.

### Which function declaration with default parameters is valid? {#cpp-w3s-basics-032}
- [ ] `void f(int a = 1, int b);`
- [x] `void f(int a, int b = 2);`
- [ ] `void f(int a = 1, int b, int c = 3);`
- [ ] `void f(= 1 int a);`
> Default parameters must come after all non-default parameters.

### `void myFunction(int myNumbers[5])` — what does the function actually receive? {#cpp-w3s-basics-033}
- [ ] A copy of the 5 elements
- [x] A pointer to the first element (`int*`)
- [ ] A reference to an array of exactly 5 ints
- [ ] A `std::vector<int>`
> Array parameters decay to pointers; the `5` is ignored. The callee cannot know the length, so pass it separately.

### `void swapNums(int &x, int &y)` vs `void swapNums(int x, int y)` — which swaps the caller's variables? {#cpp-w3s-basics-034}
- [x] Only the reference version
- [ ] Only the value version
- [ ] Both
- [ ] Neither; you need pointers
> Pass by value works on copies. Pass by reference (or by pointer) modifies the original variables.

### Which pair of functions is a valid overload? {#cpp-w3s-basics-035}
- [ ] `int f(int)` and `double f(int)`
- [x] `int plus(int, int)` and `double plus(double, double)`
- [ ] `void g(int a)` and `void g(int b)`
- [ ] `void h()` and `int h()`
> Overloads must differ in parameter types or number; the return type and parameter names do not count.

### What does this print? {#cpp-w3s-basics-036}
```cpp
int x = 5;
void f() { int x = 10; cout << x << ::x; }
```
- [ ] 55
- [x] 105
- [ ] 1010
- [ ] A compile error
> The local `x` shadows the global; `::x` refers to the global one.

### What does `sum(4)` return for `int sum(int k) { if (k > 0) return k + sum(k - 1); else return 0; }`? {#cpp-w3s-basics-037}
- [ ] 4
- [x] 10
- [ ] 24
- [ ] Infinite recursion
> 4 + 3 + 2 + 1 + 0 = 10. `k == 0` is the base case.

### What does this print? {#cpp-w3s-basics-038}
```cpp
int x = 10;
auto show = [x]() { cout << x; };
x = 20;
show();
```
- [x] 10
- [ ] 20
- [ ] A compile error
- [ ] Undefined
> `[x]` copies x when the lambda is created. `[&x]` would print 20.

### `namespace A { int v = 1; } namespace B { int v = 2; } using namespace A; using namespace B;` — what does `cout << v;` do? {#cpp-w3s-basics-039}
- [ ] Prints 1
- [ ] Prints 2
- [x] A compile error: `v` is ambiguous
- [ ] Prints 3
> Both using-directives bring a `v` into scope. Qualify it as `A::v` or `B::v`.

### Without calling `srand`, what does `rand()` return each time you run the program? {#cpp-w3s-basics-040}
- [x] The same sequence of numbers every run
- [ ] A different sequence every run
- [ ] Always 0
- [ ] A compile error
> `rand()` is pseudo-random with a default seed (as if `srand(1)`). Seed with `srand(time(0))` for a different sequence.

### Which expression gives a random number from 1 to 6? {#cpp-w3s-basics-041}
- [ ] `rand() % 6`
- [x] `rand() % 6 + 1`
- [ ] `rand() % 7`
- [ ] `rand(1, 6)`
> `rand() % 6` gives 0–5; adding 1 shifts it to 1–6.
