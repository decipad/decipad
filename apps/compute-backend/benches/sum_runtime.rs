use criterion::{criterion_group, criterion_main, Criterion};

use compute_backend::tests::sum_runtime;

fn bench_sum_runtime(c: &mut Criterion) {
    c.bench_function("bench_sum_runtime", |b| {
        b.iter(|| {
            std::hint::black_box(for i in 10000000..=10000000 {
                sum_runtime(i)
            });
        });
    });
}

criterion_group!(benches, bench_sum_runtime);

criterion_main!(benches);
