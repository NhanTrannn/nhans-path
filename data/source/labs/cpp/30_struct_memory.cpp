/*
 * Lab: Structures, array size with sizeof, references vs pointers, new/delete, passing arrays and structures
 * Topic: C++ basics (W3Schools: Arrays, Structures, References, Pointers, Memory Management, Function Parameters)
 * Predict before running: What is sizeof(nums) / sizeof(nums[0])? Inside a function that takes int arr[], what is sizeof(arr)? Does changing a struct passed by value change the caller's struct? After r = b, does r refer to b? What does *p print after new int(42), and what does arr[2] print after new int[5]{1, 2, 3}?
 * Key idea: sizeof(array) / sizeof(element) counts elements, but only where the real array is visible: a parameter int arr[] is just int*. Structs are copied when passed by value; pass by reference to modify them (or by const reference to avoid the copy). A reference cannot be reseated: r = b assigns b's value to the referenced variable. Every new needs a delete, every new[] a delete[].
 * Try next: Remove delete[] and run under valgrind --leak-check=full. Add a member to Car and see how sizeof(Car) changes (padding).
 * Intentional compiler warning: -Wsizeof-array-argument in print_size and -Wunused-but-set-variable on the by-value foreach loop (both are the point of the lab).
 */
#include <iostream>
#include <string>
using namespace std;

struct Car {
    string brand;
    int year;
};

void print_size(int arr[]) { cout << "inside function: sizeof(arr) = " << sizeof(arr) << '\n'; }
void sum_array(int arr[], int n, int &out)
{
    out = 0;
    for (int i = 0; i < n; i++) out += arr[i];
}
void by_value(Car c) { c.year = 2000; }
void by_ref(Car &c) { c.year = 2000; }

int main()
{
    int nums[] = {10, 20, 30, 40, 50};
    cout << "sizeof(nums) = " << sizeof(nums) << ", elements = " << sizeof(nums) / sizeof(nums[0]) << '\n';
    print_size(nums);
    int total;
    sum_array(nums, 5, total);
    cout << "sum = " << total << '\n';

    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
    cout << "grid[1][2] = " << grid[1][2] << ", rows = " << sizeof(grid) / sizeof(grid[0]) << '\n';

    for (int &n : nums) n *= 2;
    for (int n : nums) n = 0;
    cout << "after foreach: " << nums[0] << ' ' << nums[4] << '\n';

    Car c1 = {"BMW", 1999};
    Car c2 = c1;
    c2.brand = "Ford";
    by_value(c1);
    cout << "c1 = " << c1.brand << ' ' << c1.year << ", c2 = " << c2.brand << '\n';
    by_ref(c1);
    cout << "after by_ref: c1.year = " << c1.year << '\n';

    struct { int x, y; } point = {3, 4};
    cout << "anonymous struct: " << point.x + point.y << '\n';

    int a = 1, b = 2;
    int &r = a;
    r = b;
    r++;
    cout << "a = " << a << ", b = " << b << ", &r == &a ? " << (&r == &a) << '\n';

    int *p = &a;
    *p = 7;
    p = &b;
    *p = 9;
    cout << "a = " << a << ", b = " << b << '\n';

    int *q = new int(42);
    int *arr = new int[5]{1, 2, 3};
    cout << "*q = " << *q << ", arr[2] = " << arr[2] << ", arr[4] = " << arr[4] << '\n';
    delete q;
    delete[] arr;
    q = nullptr;
    cout << "q == nullptr ? " << (q == nullptr) << '\n';

    Car *heap = new Car{"Volvo", 2020};
    cout << heap->brand << ' ' << (*heap).year << '\n';
    delete heap;
}
