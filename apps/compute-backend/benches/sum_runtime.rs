use criterion::{criterion_group, criterion_main, Criterion};

use compute_backend::tests::sum_runtime;

fn bench_sum_runtime(c: &mut Criterion) {
    c.bench_function("bench_sum_runtime", |b| {
        b.iter(|| {
            let mut overflowcount = 0;
            std::hint::black_box(for i in 10000000..=10000000 {
                if sum_runtime(i) {
                    overflowcount += 1;
                }
            });
            println!("{overflowcount}");
        });
    });
}

criterion_group!(benches, bench_sum_runtime);

criterion_main!(benches);
