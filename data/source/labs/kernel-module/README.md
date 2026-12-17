# kernel-module (for reference — skip it if you are short on time)

Do not build it with `make` at the top level. Work in this directory:

```sh
sudo apt install build-essential linux-headers-$(uname -r)
make
sudo insmod hello.ko            # or: sudo insmod hello.ko count=3
dmesg | tail
lsmod | grep hello
modinfo hello.ko
sudo rmmod hello
dmesg | tail -1
make clean
```

> **WSL2**: WSL2 runs Microsoft's own kernel, and Ubuntu has no `linux-headers-$(uname -r)` package for it, so the
> steps above fail at `apt install` / `make`. Read `hello.c` and the expected `dmesg` output in `ANSWERS.md` instead;
> to really load a module you need a Linux machine or VM with a stock Ubuntu kernel.

> ⚠️ **Secure Boot**: if Secure Boot is enabled, `insmod` may be refused
> (`Key was rejected by service`) because the module is not signed. Then simply **building** `hello.ko` is enough;
> you do **not** need to disable Secure Boot.
