import { expect, test } from './manager/decipad-tests';
import { snapshot } from '../utils/src';

test.describe('Stripe integration', () => {
  test('testing Stripe Checkout integration', async ({ randomFreeUser }) => {
    type Plan = 'FREE' | 'PLUS' | 'TEAM';

    type Feature =
      | 'allow_export_csv'
      | 'allow_submit_block'
      | 'allow_publish_controls'
      | 'ai_credits_initial'
      | 'query_credits_initial'
      | 'workspace_storage_mb_initial'
      | 'ai_credits_renue'
      | 'query_credits_renue';

    type PlanValue = {
      [key in Feature]: boolean | number;
    };

    const PLAN_VALUES: Record<Plan, PlanValue> = {
      FREE: {
        allow_export_csv: false,
        allow_submit_block: false,
        allow_publish_controls: false,
        ai_credits_initial: 250,
        query_credits_initial: 10,
        workspace_storage_mb_initial: 10,
        ai_credits_renue: 0,
        query_credits_renue: 0,
      },
      PLUS: {
        allow_export_csv: false,
        allow_submit_block: true,
        allow_publish_controls: true,
        ai_credits_initial: 0,
        query_credits_initial: 0,
        workspace_storage_mb_initial: 50,
        ai_credits_renue: 500,
        query_credits_renue: 500,
      },
      TEAM: {
        allow_export_csv: true,
        allow_submit_block: true,
        allow_publish_controls: true,
        ai_credits_initial: 0,
        query_credits_initial: 0,
        workspace_storage_mb_initial: 200,
        ai_credits_renue: 2000,
        query_credits_renue: 2000,
      },
    };

    function getPlanValue(plan: Plan, feature: Feature): boolean | number {
      return PLAN_VALUES[plan][feature];
    }

    // Test cases
    console.log(getPlanValue('FREE', 'ai_credits_initial')); // Output: 250
    console.log(getPlanValue('PLUS', 'allow_export_csv')); // Output: false
    console.log(getPlanValue('TEAM', 'ai_credits_renue')); // Output: 2000
  });
});
