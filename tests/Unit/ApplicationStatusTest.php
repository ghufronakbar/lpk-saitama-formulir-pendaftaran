<?php

use App\Enums\ApplicationStatus;

test('transisi status verifikasi sesuai alur IM Japan', function () {
    expect(ApplicationStatus::Submitted->canTransitionTo(ApplicationStatus::InReview))->toBeTrue()
        ->and(ApplicationStatus::Submitted->canTransitionTo(ApplicationStatus::Accepted))->toBeTrue()
        ->and(ApplicationStatus::Submitted->canTransitionTo(ApplicationStatus::Rejected))->toBeTrue()
        ->and(ApplicationStatus::InReview->canTransitionTo(ApplicationStatus::Accepted))->toBeTrue()
        ->and(ApplicationStatus::InReview->canTransitionTo(ApplicationStatus::Rejected))->toBeTrue()
        ->and(ApplicationStatus::Accepted->canTransitionTo(ApplicationStatus::InReview))->toBeTrue()
        ->and(ApplicationStatus::Rejected->canTransitionTo(ApplicationStatus::InReview))->toBeTrue()
        ->and(ApplicationStatus::Accepted->canTransitionTo(ApplicationStatus::Submitted))->toBeFalse();
});
