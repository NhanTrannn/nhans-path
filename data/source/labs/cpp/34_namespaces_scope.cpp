/*
 * Lab: Namespaces, scope and shadowing, auto, <cmath>, random numbers with a fixed seed
 * Topic: C++ basics (W3Schools: Namespaces, Scope, The auto Keyword, Math, Random Numbers)
 * Predict before running: Which x does each line print: the global one, the namespace one, the local one or the block one? What type does auto deduce for 5, 5.0, 'a' and "hi"? What are sqrt(64), pow(2, 10), round(2.5), round(-2.5), ceil(-1.5), floor(-1.5) and abs(-3)? Does rand() give the same sequence after srand(42) twice?
 * Key idea: An inner name hides (shadows) an outer one; ::x reaches the global, ns::x the namespace member. using namespace brings every name in, which can cause ambiguity. auto deduces from the initializer: "hi" is const char*, not std::string. round() rounds halfway cases away from zero. rand() is a pseudo-random sequence fully determined by the seed: srand(time(0)) differs per run, the same seed repeats the sequence.
 * Try next: Add using namespace Bosch; and print x without a prefix (ambiguous with the global x?). Replace rand() % 6 + 1 with std::uniform_int_distribution from <random>.
 */
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <string>
#include <typeinfo>
using namespace std;

int x = 1;

namespace Bosch {
    int x = 2;
    namespace Lab {
        int x = 3;
        int twice(int n) { return 2 * n; }
    }
}
namespace BL = Bosch::Lab;

int counter()
{
    static int calls = 0;
    return ++calls;
}

int main()
{
    cout << "global x = " << x << '\n';
    int x = 10;
    {
        int x = 20;
        cout << "block x = " << x << ", ::x = " << ::x << '\n';
    }
    cout << "local x = " << x << ", Bosch::x = " << Bosch::x << ", BL::x = " << BL::x << ", BL::twice(4) = " << BL::twice(4) << '\n';

    for (int i = 0; i < 3; i++) {
        int x = i;
        (void)x;
    }
    cout << "after loop, local x = " << x << '\n';
    counter();
    counter();
    cout << "counter() third call = " << counter() << '\n';

    auto a = 5;
    auto b = 5.0;
    auto c = 'a';
    auto d = "hi";
    auto e = string("hi");
    cout << "auto: int " << (typeid(a) == typeid(int)) << ", double " << (typeid(b) == typeid(double))
         << ", char " << (typeid(c) == typeid(char)) << ", const char* " << (typeid(d) == typeid(const char *))
         << ", string " << (typeid(e) == typeid(string)) << '\n';
    cout << "5 / 2 = " << 5 / 2 << ", 5 / 2.0 = " << 5 / 2.0 << ", 7 % 3 = " << 7 % 3 << '\n';

    cout << "sqrt(64) = " << sqrt(64) << ", pow(2, 10) = " << pow(2, 10) << ", cbrt(27) = " << cbrt(27) << '\n';
    cout << "round(2.5) = " << round(2.5) << ", round(-2.5) = " << round(-2.5) << ", ceil(-1.5) = " << ceil(-1.5)
         << ", floor(-1.5) = " << floor(-1.5) << ", trunc(-1.5) = " << trunc(-1.5) << '\n';
    cout << "abs(-3) = " << abs(-3) << ", max(5, 10) = " << max(5, 10) << ", min(5, 10) = " << min(5, 10) << '\n';

    srand(42);
    int r1 = rand(), r2 = rand();
    srand(42);
    int s1 = rand(), s2 = rand();
    cout << "same seed, same sequence ? " << (r1 == s1 && r2 == s2) << '\n';
    bool in_range = true;
    for (int i = 0; i < 1000; i++) {
        int dice = rand() % 6 + 1;
        if (dice < 1 || dice > 6) in_range = false;
    }
    cout << "rand() % 6 + 1 always in 1..6 ? " << in_range << ", RAND_MAX >= 32767 ? " << (RAND_MAX >= 32767) << '\n';
}
