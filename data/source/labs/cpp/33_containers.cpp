/*
 * Lab: STL containers: vector, list, stack, queue, deque, set, map, iterators, algorithms
 * Topic: C++ data structures (W3Schools: Vectors, List, Stacks, Queues, Deque, Sets, Maps, Iterators, Algorithms)
 * Predict before running: What are v.front(), v.back() and v.size() after pop_back? What does a list print after push_front/pop_back? In what order does a stack pop 1, 2, 3? A queue? What does a set print from {"BMW", "Ford", "BMW", "Audi"}? What does m["Volvo"] do when the key is missing? What does find return when the value is not there?
 * Key idea: vector: push_back/pop_back at the end, [] unchecked, .at() checked. list: also push_front/pop_front, no [] access. stack (LIFO): push/pop/top. queue (FIFO): push/pop/front/back. deque: both ends plus []. set: sorted, unique. map: sorted by key, m[key] inserts a default value when missing; use count/find to test. Algorithms work on iterator ranges [begin, end).
 * Try next: Use set<int, greater<int>> for a descending set. Replace m["Volvo"] with m.at("Volvo") and catch the exception.
 */
#include <algorithm>
#include <deque>
#include <iostream>
#include <list>
#include <map>
#include <queue>
#include <set>
#include <stack>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

int main()
{
    vector<string> v = {"Volvo", "BMW", "Ford"};
    v.push_back("Tesla");
    v.pop_back();
    v[0] = "Opel";
    cout << "vector: front = " << v.front() << ", back = " << v.back() << ", size = " << v.size() << ", empty = " << v.empty() << '\n';
    try {
        cout << v.at(5);
    } catch (const out_of_range &) {
        cout << "v.at(5) threw out_of_range\n";
    }

    list<int> l = {2, 3};
    l.push_front(1);
    l.push_back(4);
    l.pop_back();
    cout << "list:";
    for (int x : l) cout << ' ' << x;
    cout << '\n';

    stack<int> s;
    queue<int> q;
    for (int i = 1; i <= 3; i++) { s.push(i); q.push(i); }
    cout << "stack pops:";
    while (!s.empty()) { cout << ' ' << s.top(); s.pop(); }
    cout << ", queue pops:";
    while (!q.empty()) { cout << ' ' << q.front(); q.pop(); }
    cout << '\n';

    deque<int> d = {2};
    d.push_front(1);
    d.push_back(3);
    cout << "deque: d[0] = " << d[0] << ", d.back() = " << d.back() << ", size = " << d.size() << '\n';

    set<string> brands = {"BMW", "Ford", "BMW", "Audi"};
    brands.insert("Ford");
    brands.erase("BMW");
    cout << "set:";
    for (const string &b : brands) cout << ' ' << b;
    cout << ", size = " << brands.size() << '\n';

    map<string, int> people = {{"John", 32}, {"Adele", 45}};
    cout << "map size before = " << people.size();
    int volvo = people["Volvo"];
    cout << ", m[\"Volvo\"] = " << volvo << ", size after = " << people.size() << ", count(\"Bo\") = " << people.count("Bo") << '\n';
    people.erase("Volvo");
    people["Bo"] = 20;
    for (auto it = people.begin(); it != people.end(); ++it) cout << it->first << '=' << it->second << ' ';
    cout << '\n';

    vector<int> nums = {5, 1, 4, 2, 3};
    sort(nums.begin(), nums.end());
    auto it = find(nums.begin(), nums.end(), 4);
    auto none = find(nums.begin(), nums.end(), 9);
    cout << "sorted:";
    for (auto i = nums.begin(); i != nums.end(); ++i) cout << ' ' << *i;
    cout << ", find 4 at index " << (it - nums.begin()) << ", find 9 == end ? " << (none == nums.end()) << '\n';
    cout << "reverse:";
    for (auto r = nums.rbegin(); r != nums.rend(); ++r) cout << ' ' << *r;
    cout << ", max = " << *max_element(nums.begin(), nums.end()) << ", min = " << *min_element(nums.begin(), nums.end()) << '\n';
}
