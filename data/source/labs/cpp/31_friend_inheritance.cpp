/*
 * Lab: Encapsulation, friend functions, multilevel and multiple inheritance, access specifiers, class templates
 * Topic: C++ classes (W3Schools: Encapsulation, Friend Functions, Inheritance, Polymorphism, Templates)
 * Predict before running: Does set_salary(-5) change the salary? Can a friend function read a private member? In what order do the constructors of SportsCar run? Which constructor runs first for class Duck : public Swimmer, public Flyer? Through a Base*, which sound() (not virtual) and speak() (virtual) run? What do Box<int> and Box<string> print?
 * Key idea: Encapsulation = private data + public getters/setters that can validate. A friend function is NOT a member, but it can access private/protected members of the class that declares it friend. Multilevel: Vehicle → Car → SportsCar, constructors run top-down, destructors bottom-up. Multiple inheritance: base constructors run in the order of the base list, not the initializer list. Only virtual functions are dispatched dynamically.
 * Intentional compiler warning: -Wreorder on Duck's constructor (the initializer list order is not the order the bases are built in).
 * Try next: Change Duck's base list to public Flyer, public Swimmer. Make speak() in Animal non-virtual and compare. Call Box<double> with 2.5.
 */
#include <iostream>
#include <string>
using namespace std;

class Employee {
    int salary = 0;
public:
    void set_salary(int s) { if (s >= 0) salary = s; }
    int get_salary() const { return salary; }
    friend void audit(const Employee &e);
};
void audit(const Employee &e) { cout << "audit sees private salary = " << e.salary << '\n'; }

class Vehicle {
public:
    Vehicle() { cout << "Vehicle "; }
    ~Vehicle() { cout << "~Vehicle "; }
protected:
    string brand = "Ford";
};
class Car : public Vehicle {
public:
    Car() { cout << "Car "; }
    ~Car() { cout << "~Car "; }
};
class SportsCar : public Car {
public:
    SportsCar() { cout << "SportsCar\n"; }
    ~SportsCar() { cout << "~SportsCar "; }
    string get_brand() const { return brand; }   // protected: visible in derived classes
};

class Flyer { public: Flyer() { cout << "Flyer "; } void fly() { cout << "fly "; } };
class Swimmer { public: Swimmer() { cout << "Swimmer "; } void swim() { cout << "swim "; } };
class Duck : public Swimmer, public Flyer {
public:
    Duck() : Flyer(), Swimmer() { cout << "Duck\n"; }
};

class Animal {
public:
    void sound() { cout << "Animal::sound "; }
    virtual void speak() { cout << "Animal::speak\n"; }
    virtual ~Animal() = default;
};
class Dog : public Animal {
public:
    void sound() { cout << "Dog::sound "; }
    void speak() override { cout << "Dog::speak\n"; }
};

template <typename T>
class Box {
    T value;
public:
    Box(T v) : value(v) {}
    T get() const { return value; }
};
template <typename T>
T bigger(T a, T b) { return a > b ? a : b; }

int main()
{
    Employee e;
    e.set_salary(5000);
    e.set_salary(-5);
    cout << "salary = " << e.get_salary() << '\n';
    audit(e);

    {
        SportsCar s;
        cout << "brand = " << s.get_brand() << '\n';
    }
    cout << '\n';

    Duck d;
    d.fly();
    d.swim();
    cout << '\n';

    Dog dog;
    Animal *pa = &dog;
    pa->sound();
    pa->speak();
    dog.sound();
    dog.speak();

    Box<int> bi(7);
    Box<string> bs("hi");
    cout << "Box<int> = " << bi.get() << ", Box<string> = " << bs.get() << '\n';
    cout << "bigger(3, 9) = " << bigger(3, 9) << ", bigger<double>(2, 2.5) = " << bigger<double>(2, 2.5) << '\n';
}
