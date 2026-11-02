---
tags: [cpp, w3schools, classes, inheritance, templates, files, exceptions]
---

# W3Schools C++ (2): classes, inheritance, templates, files, dates, errors

## Theory

Follows the W3Schools C++ tutorial, chapters *C++ Classes* and *C++ Errors*. Labs: `cpp/31_friend_inheritance`, `cpp/32_files`, `cpp/35_input_validation_ctime`.

### OOP, classes and objects
- OOP vs procedural: data and the functions on it live together; code is easier to reuse and maintain (DRY — "Don't Repeat Yourself").
- A **class** is a template/blueprint, an **object** is an instance of it. Attributes (data members) and methods (member functions) are the class's **members**.
- `class MyClass { public: int myNum; string myString; };` — note the `;` after `}`. Create objects: `MyClass myObj;`, access members with `.`.

### Class methods
- Defined **inside** the class: `void myMethod() { ... }` (implicitly inline).
- Defined **outside**: declare inside, then `void MyClass::myMethod() { ... }` with the scope resolution operator `::`.
- Methods can take parameters and return values like normal functions.

### Constructors
- Same name as the class, **no return type** (not even `void`), called automatically when an object is created. Usually `public`.
- Can take parameters: `Car(string x, string y, int z) { brand = x; ... }`, and can be defined outside: `Car::Car(string x, ...) { ... }`.
- Constructor overloading: several constructors with different parameter lists; the arguments choose which one runs.
- If you write no constructor, the compiler generates a default one. If you write any constructor with parameters, the default constructor is **no longer** generated (`Car c;` then fails unless you add `Car() {}` or `Car() = default;`).

### Access specifiers and encapsulation
| Specifier | Accessible from |
| --- | --- |
| `public` | everywhere |
| `private` | only inside the class (and its friends) |
| `protected` | inside the class, its friends and derived classes |
- Members of a `class` are `private` by default; members of a `struct` are `public`.
- Encapsulation: make attributes `private` and expose them through public **getters/setters** (`getSalary()`, `setSalary(int s)`). The setter can validate input, the class can change its internal representation without breaking callers.

### Friend functions
- `friend void displaySalary(Employee emp);` inside the class lets that **non-member** function access private/protected members.
- Friendship is granted by the class (not taken), is not inherited and not transitive. A whole class can be a friend: `friend class Manager;`.
- Typical use: `operator<<` that needs private data.

### Inheritance
- `class Car : public Vehicle { ... };` — Car (derived/child) inherits the members of Vehicle (base/parent). Use it to reuse code.
- **Multilevel**: `class MyChild : public MyClass`, `class MyGrandChild : public MyChild` — the grandchild inherits from both. Construction order: base first (top-down); destruction: reverse.
- **Multiple**: `class MyChildClass : public MyClass, public MyOtherClass` — bases are constructed in the order they are listed. Two bases with the same member name → ambiguous call, resolve with `MyClass::name`. A shared common base causes the diamond problem (fixed with `virtual` inheritance).
- Inheritance access: with `public` inheritance public stays public and protected stays protected; `protected` inheritance makes public members protected; `private` inheritance makes both private. Private members of the base are never accessible in the derived class (but they still exist in the object).

### Polymorphism and virtual functions
- Polymorphism: "many forms" — classes related by inheritance provide their own version of a method (`Animal::animalSound`, `Pig::animalSound`).
- Without `virtual`, a call through a `Base*`/`Base&` uses the **static** (declared) type → always `Base::f`. With `virtual` in the base, the call uses the **dynamic** (real) type → `Derived::f` (runtime / late binding, via the vtable).
- `override` (C++11) asks the compiler to check that the function really overrides a virtual one. Pure virtual: `virtual void f() = 0;` → the class becomes **abstract** (cannot be instantiated).
- A base class used polymorphically needs a `virtual` destructor.

### Templates
- Function template: `template <typename T> T add(T a, T b) { return a + b; }` — `add<int>(5, 3)`, or deduced: `add(2.5, 1.5)`. `add(2, 2.5)` fails to deduce (int vs double) unless you write `add<double>(2, 2.5)`.
- Class template: `template <typename T> class Box { T value; ... };` used as `Box<int> b(5);`, `Box<string> s("Hi");`. Multiple parameters: `template <typename T1, typename T2> class Pair`.
- `typename` and `class` are interchangeable in the template parameter list. Templates are instantiated at compile time; their definitions usually live in headers.

### Files (`<fstream>`)
| Class | Purpose |
| --- | --- |
| `ofstream` | create and write to files (default mode truncates) |
| `ifstream` | read from files |
| `fstream` | read and write (open with `ios::in` and `ios::out`) |
- Write: `ofstream MyFile("filename.txt"); MyFile << "text"; MyFile.close();`.
- Read line by line: `while (getline(MyReadFile, myText)) { cout << myText; }`.
- Open modes: `ios::app` append, `ios::trunc` erase, `ios::binary`, `ios::ate` start at the end. Check `is_open()` or `if (!file)`; opening a missing file for reading does **not** throw. The destructor closes the file.

### Date and time (`<ctime>`)
- `time_t now = time(0);` (or `time(nullptr)`) — seconds since 1 January 1970 (the Unix epoch). `ctime(&now)` → a readable string like `"Wed Oct 28 10:00:00 2026\n"`.
- `struct tm` holds the fields: `tm_sec`, `tm_min`, `tm_hour`, `tm_mday` (1–31), `tm_mon` (**0–11**), `tm_year` (**years since 1900**), `tm_wday` (0 = Sunday), `tm_yday`, `tm_isdst`.
- `localtime(&t)` / `gmtime(&t)` convert `time_t` → `tm*`; `mktime(&tm)` converts `tm` → `time_t` and **normalizes** out-of-range fields (32 Jan → 1 Feb) and fills in `tm_wday`; `asctime(&tm)` formats a `tm`; `strftime(buf, size, "%d.%m.%Y", &tm)` formats with specifiers (`%Y %m %d %H %M %S %A %B`).
- `difftime(end, start)` — the difference in seconds as a `double`. `clock()` — processor time used; divide by `CLOCKS_PER_SEC` to get seconds (to measure performance).

### Errors and debugging
- Compile-time errors: syntax errors (missing `;`), type errors, undeclared variables. Runtime errors: dividing by zero, out-of-bounds access, using a deleted pointer. Logic errors: the program runs but gives the wrong result.
- Undefined behavior: uninitialized variables, out-of-bounds, dangling pointers — anything can happen, including "it works".
- Debugging: print variable values (`cout`, or `cerr` for errors — unbuffered stderr), check one thing at a time, use a debugger (breakpoints, step, watch), read the warnings (`-Wall`).

### Exceptions
- `try { ... throw value; } catch (type e) { ... }` — `throw` can throw any type: an int (`throw 505;`), a string, or an exception object (`throw runtime_error("...")`).
- `catch (...)` catches any type of exception and must be last. The first matching `catch` wins (put derived classes before bases).
- Standard exceptions in `<stdexcept>`: `runtime_error`, `logic_error`, `out_of_range` (thrown by `.at()`), `invalid_argument` (thrown by `stoi("abc")`), all derived from `std::exception` with `.what()`. Catch them by `const &`.
- An exception not caught anywhere calls `std::terminate` → the program aborts.

### Input validation
- `if (cin >> x)` / `cin.fail()` tells whether the input was valid. A failed read sets the fail state and leaves the bad characters in the buffer.
- The recovery pattern: `while (!(cin >> num)) { cout << "Invalid"; cin.clear(); cin.ignore(10000, '\n'); }` — `clear()` resets the error flags, `ignore()` discards the bad input. Both are needed.
- Range check in a loop: `do { cin >> n; } while (n < 1 || n > 5);`. Check strings too (`name.empty()`, `isdigit` on each char).
- Mixing `cin >> x` with `getline` leaves a `'\n'` behind: the next `getline` reads an empty line. Call `cin.ignore()` or use `getline(cin >> ws, s)`.

## Quiz

### What is the relationship between a class and an object? {#cpp-w3s-classes-errors-001}
- [x] A class is a template; an object is an instance of it
- [ ] An object is a template; a class is an instance of it
- [ ] They are the same thing
- [ ] A class is a variable, an object is a function
> Many objects can be created from one class; each has its own copy of the non-static attributes.

### What is missing from this class definition? {#cpp-w3s-classes-errors-002}
```cpp
class MyClass {
  public:
    int myNum;
}
```
- [ ] A constructor
- [x] A semicolon after the closing brace
- [ ] A `private:` section
- [ ] Nothing, it compiles
> A class definition ends with `};`. Forgetting the `;` causes confusing errors on the following line.

### How do you define the method `speed` of class `Car` outside the class? {#cpp-w3s-classes-errors-003}
- [ ] `int speed(int maxSpeed) { ... }`
- [ ] `int Car.speed(int maxSpeed) { ... }`
- [x] `int Car::speed(int maxSpeed) { ... }`
- [ ] `int Car->speed(int maxSpeed) { ... }`
> The scope resolution operator `::` ties the definition to the class.

### Which statements about constructors are TRUE? (select all that apply) {#cpp-w3s-classes-errors-004}
- [x] They have the same name as the class
- [x] They have no return type, not even `void`
- [x] They can be overloaded
- [ ] They must always be called explicitly after creating the object
> A constructor runs automatically when the object is created; overloads are chosen by the arguments.

### A class has only `Car(string brand)`. What does `Car c;` do? {#cpp-w3s-classes-errors-005}
- [ ] Calls `Car(string)` with an empty string
- [ ] Calls a compiler-generated default constructor
- [x] A compile error: there is no default constructor
- [ ] Leaves the object uninitialized
> Writing any constructor suppresses the implicit default constructor. Add `Car() = default;` or a default argument.

### What is the default access of members in a `class` and in a `struct`? {#cpp-w3s-classes-errors-006}
- [x] class: private, struct: public
- [ ] class: public, struct: private
- [ ] Both private
- [ ] Both public
> This is the only difference between `class` and `struct` in C++ (also for the default inheritance access).

### Which access specifier lets a derived class use a member, but not code outside the class hierarchy? {#cpp-w3s-classes-errors-007}
- [ ] public
- [ ] private
- [x] protected
- [ ] friend
> `protected` members are visible in the class, its friends and derived classes.

### What is the main idea of encapsulation? {#cpp-w3s-classes-errors-008}
- [ ] Every member should be public so that it is easy to use
- [x] Hide data as private and access it through public getters and setters
- [ ] Put every class in its own namespace
- [ ] Use templates for every class
> Private data plus controlled access (and validation) means the class protects its invariants.

### Which statements about friend functions are TRUE? (select all that apply) {#cpp-w3s-classes-errors-009}
- [x] A friend function can access the private members of the class that declares it friend
- [x] A friend function is not a member of the class
- [ ] Friendship is inherited by derived classes
- [ ] A function can declare itself a friend of any class
> Friendship is granted by the class, is not inherited and is not transitive.

### In which order do the constructors run for `MyGrandChild g;` with `MyGrandChild : public MyChild` and `MyChild : public MyClass`? {#cpp-w3s-classes-errors-010}
- [ ] MyGrandChild, MyChild, MyClass
- [x] MyClass, MyChild, MyGrandChild
- [ ] Only MyGrandChild
- [ ] MyChild, MyClass, MyGrandChild
> Bases are constructed first, top-down; destructors run in reverse order.

### `class D : public B1, public B2` and both B1 and B2 have a method `show()`. What does `d.show()` do? {#cpp-w3s-classes-errors-011}
- [ ] Calls B1::show (listed first)
- [ ] Calls B2::show (listed last)
- [x] A compile error: ambiguous
- [ ] Calls both
> Name lookup finds two candidates. Write `d.B1::show()` or add `using B1::show;` / a `show()` in D.

### With `class D : public B1, public B2` and the constructor `D() : B2(), B1() {}`, which base constructor runs first? {#cpp-w3s-classes-errors-012}
- [x] B1
- [ ] B2
- [ ] It is unspecified
- [ ] Neither; base constructors must be called in the body
> Bases are initialized in the order they are declared in the base list, regardless of the initializer list (gcc warns with `-Wreorder`).

### With `class Derived : protected Base`, a `public` member of Base becomes what in Derived? {#cpp-w3s-classes-errors-013}
- [ ] public
- [x] protected
- [ ] private
- [ ] inaccessible
> Protected inheritance lowers public members to protected. Private inheritance would make them private.

### `animalSound()` is NOT virtual in Animal and Pig redefines it. What does this print? {#cpp-w3s-classes-errors-014}
```cpp
Pig p;
Animal *a = &p;
a->animalSound();
```
- [x] Animal's version
- [ ] Pig's version
- [ ] Both
- [ ] A compile error
> A non-virtual call is bound at compile time to the static type (`Animal*`). Make it `virtual` for runtime polymorphism.

### What does adding `virtual` to the base function change? {#cpp-w3s-classes-errors-015}
- [ ] The function can no longer be called through a pointer
- [x] Calls through a base pointer/reference use the function of the object's real (dynamic) type
- [ ] The function must be redefined in every derived class
- [ ] The function becomes static
> Virtual dispatch (late binding) uses the vtable of the actual object.

### What makes a class abstract? {#cpp-w3s-classes-errors-016}
- [ ] Having a virtual function
- [x] Having at least one pure virtual function `virtual void f() = 0;`
- [ ] Having only private members
- [ ] Having a virtual destructor
> An abstract class cannot be instantiated; derived classes must override the pure virtual functions to become concrete.

### `template <typename T> T add(T a, T b)`. Which call does NOT compile? {#cpp-w3s-classes-errors-017}
- [ ] `add(2, 3)`
- [ ] `add(2.5, 1.5)`
- [x] `add(2, 2.5)`
- [ ] `add<double>(2, 2.5)`
> Deduction gets `int` from the first argument and `double` from the second — a conflict. Explicit `<double>` resolves it.

### How do you create a `Box` object holding an int from `template <typename T> class Box`? {#cpp-w3s-classes-errors-018}
- [ ] `Box b(5);` is required, `<int>` is not allowed
- [x] `Box<int> b(5);`
- [ ] `Box b<int>(5);`
- [ ] `template Box<int> b(5);`
> Class templates take their arguments in `<>`. (C++17 can also deduce `Box b(5);` via CTAD.)

### In a template parameter list, how do `typename` and `class` differ? {#cpp-w3s-classes-errors-019}
- [x] They mean the same thing
- [ ] `class` only accepts class types, not `int`
- [ ] `typename` only accepts built-in types
- [ ] `class` makes the template a class template
> `template <class T>` and `template <typename T>` are equivalent; both accept any type.

### Which class do you use to create a file and write to it? {#cpp-w3s-classes-errors-020}
- [x] `ofstream`
- [ ] `ifstream`
- [ ] `iostream`
- [ ] `istringstream`
> `o` = output: `ofstream`. `ifstream` reads, `fstream` does both.

### A file already contains 3 lines. What happens with `ofstream f("data.txt"); f << "new";`? {#cpp-w3s-classes-errors-021}
- [ ] "new" is added after the 3 lines
- [x] The old content is erased; the file contains only "new"
- [ ] A runtime error: the file already exists
- [ ] "new" overwrites the first 3 characters only
> The default mode of `ofstream` is `ios::out | ios::trunc`. Use `ios::app` to append.

### What is the correct way to read a text file line by line? {#cpp-w3s-classes-errors-022}
- [ ] `while (!f.eof()) { getline(f, s); cout << s; }`
- [x] `while (getline(f, s)) { cout << s; }`
- [ ] `for (string s : f) cout << s;`
- [ ] `f >> s; while (s) cout << s;`
> `getline` returns the stream, which converts to false when the read fails. The `eof()` loop processes the last line twice or an empty one.

### `ifstream f("missing.txt");` and the file does not exist. What happens? {#cpp-w3s-classes-errors-023}
- [ ] An exception is thrown
- [ ] The file is created
- [x] The stream is in a failed state; `f.is_open()` is false
- [ ] The program aborts
> File streams do not throw by default; always check `is_open()` or `if (!f)`.

### For `struct tm`, what are `tm_mon` and `tm_year` for 15 March 2026? {#cpp-w3s-classes-errors-024}
- [ ] 3 and 2026
- [x] 2 and 126
- [ ] 2 and 2026
- [ ] 3 and 126
> Months count from 0 (January = 0) and years from 1900.

### What does `time(0)` (or `time(nullptr)`) return? {#cpp-w3s-classes-errors-025}
- [ ] The current date as a string
- [x] The number of seconds since 1 January 1970 (the Unix epoch)
- [ ] The CPU time used by the program
- [ ] The milliseconds since the program started
> `time_t` counts seconds since the epoch. `ctime()` turns it into a readable string; `clock()` measures CPU time.

### `tm` has `tm_mday = 32, tm_mon = 0` (January). What does `mktime(&t)` do? {#cpp-w3s-classes-errors-026}
- [ ] Returns -1 because 32 is invalid
- [x] Normalizes the date to 1 February and updates the fields (including `tm_wday`)
- [ ] Clamps the day to 31 January
- [ ] Undefined behavior
> `mktime` normalizes out-of-range fields — useful for adding days to a date.

### Which function measures how long a piece of code runs in processor time? {#cpp-w3s-classes-errors-027}
- [ ] `time()` divided by 1000
- [x] `clock()` divided by `CLOCKS_PER_SEC`
- [ ] `difftime()` with one argument
- [ ] `localtime()`
> `clock()` returns processor ticks; `(end - start) / (double)CLOCKS_PER_SEC` gives seconds.

### Which kind of error is a forgotten `;` at the end of a statement? {#cpp-w3s-classes-errors-028}
- [x] A compile-time (syntax) error
- [ ] A runtime error
- [ ] A logic error
- [ ] A linker error
> The compiler cannot parse the code and refuses to build it.

### A program compiles and runs but calculates the average wrongly. Which kind of error is it? {#cpp-w3s-classes-errors-029}
- [ ] Syntax error
- [ ] Runtime error
- [x] Logic error
- [ ] Linker error
> Nobody reports a logic error; you find it with testing, prints or a debugger.

### What does this print? {#cpp-w3s-classes-errors-030}
```cpp
try {
  int age = 15;
  if (age >= 18) cout << "Access granted";
  else throw (age);
} catch (int myNum) {
  cout << "Access denied - Age is: " << myNum;
}
```
- [ ] Access granted
- [x] Access denied - Age is: 15
- [ ] Nothing: you cannot throw an int
- [ ] The program aborts
> `throw` can throw a value of any type; `catch (int)` matches the thrown int.

### Where must `catch (...)` be placed? {#cpp-w3s-classes-errors-031}
- [ ] First, so it catches everything
- [x] Last, after all specific handlers
- [ ] Anywhere, the order does not matter
- [ ] Only inside a function marked `noexcept`
> Handlers are tried in order; a `catch (...)` first would hide every handler after it (it is a compile error to put it before others).

### Which exception does `vector<int> v(3); v.at(10);` throw? {#cpp-w3s-classes-errors-032}
- [ ] `invalid_argument`
- [x] `out_of_range`
- [ ] `runtime_error`
- [ ] No exception, it is undefined behavior
> `.at()` checks the index and throws `std::out_of_range`; `v[10]` would be undefined behavior.

### The user types `abc` for `int x; cin >> x;`. What is the state afterwards? {#cpp-w3s-classes-errors-033}
- [ ] x contains the ASCII code of 'a'
- [x] `cin.fail()` is true, x is 0 and "abc" is still in the input buffer
- [ ] The program throws `invalid_argument`
- [ ] cin skips "abc" automatically
> A failed extraction sets failbit and leaves the bad input. Every later `>>` fails until you `clear()` and `ignore()`.

### Why does the validation loop need BOTH `cin.clear()` and `cin.ignore(10000, '\n')`? {#cpp-w3s-classes-errors-034}
- [x] `clear()` resets the error flags, `ignore()` discards the invalid characters still in the buffer
- [ ] `clear()` empties the buffer, `ignore()` resets the flags
- [ ] Only one is needed; the other is for style
- [ ] `ignore()` reopens the stream
> With only `clear()`, the next `>>` reads the same bad characters and fails again (an infinite loop).

### What does this read into `name` when the input is `30` Enter `John` Enter? {#cpp-w3s-classes-errors-035}
```cpp
int age; string name;
cin >> age;
getline(cin, name);
```
- [ ] "John"
- [x] An empty string
- [ ] "30"
- [ ] "30 John"
> `>>` leaves the `'\n'` after 30; `getline` reads up to it at once. Use `cin.ignore()` or `getline(cin >> ws, name)`.
