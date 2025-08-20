#[test_only]
module fundsmart::fund_smart_tests {
    use std::signer;
    use std::string;
    use std::vector;
    use aptos_framework::timestamp;
    use aptos_framework::account;
    use aptos_framework::aptos_coin::{Self, AptosCoin};
    use aptos_framework::coin;
    use fundsmart::fund_smart;
    use fundsmart::fa_utils;

    #[test(aptos_framework = @0x1, admin = @fundsmart, creator = @0x123, donor1 = @0x456, donor2 = @0x789)]
    fun test_create_funding_request_success(
        aptos_framework: &signer,
        admin: &signer, 
        creator: &signer,
        donor1: &signer,
        donor2: &signer
    ) {
        // Initialize timestamp for testing
        timestamp::set_time_has_started_for_testing(aptos_framework);
        
        // Initialize APT coin for testing
        let (burn_cap, mint_cap) = aptos_coin::initialize_for_test(aptos_framework);
        
        // Create accounts
        account::create_account_for_test(signer::address_of(admin));
        account::create_account_for_test(signer::address_of(creator));
        account::create_account_for_test(signer::address_of(donor1));
        account::create_account_for_test(signer::address_of(donor2));
        
        // Initialize the module
        fund_smart::init_module_for_test(admin);
        
        // Setup test data
        let title = string::utf8(b"Hurricane Relief Fund");
        let description = string::utf8(b"Emergency funding for hurricane victims");
        let funding_goal = 1000000; // 1M APT (with 8 decimals)
        let deadline = timestamp::now_seconds() + 86400; // 24 hours from now
        let approved_wallets = vector[signer::address_of(creator), signer::address_of(donor1)];
        let apt_metadata = fa_utils::get_apt_metadata();
        
        // Create funding request
        fund_smart::create_funding_request(
            creator,
            title,
            description,
            funding_goal,
            deadline,
            approved_wallets,
            apt_metadata
        );
        
        // Verify platform stats
        let (platform_admin, total_requests, next_id) = fund_smart::get_platform_stats();
        assert!(platform_admin == signer::address_of(admin), 1);
        assert!(total_requests == 1, 2);
        assert!(next_id == 2, 3);
        
        // Verify funding requests list
        let all_requests = fund_smart::get_all_funding_requests();
        assert!(vector::length(&all_requests) == 1, 4);
        
        // Get and verify the created request by ID
        let (id, req_creator, req_title, req_desc, req_goal, current_amount, req_deadline, status, req_wallets, available_balance) = 
            fund_smart::get_funding_request(1);
            
        assert!(id == 1, 5);
        assert!(req_creator == signer::address_of(creator), 6);
        assert!(req_title == title, 7);
        assert!(req_desc == description, 8);
        assert!(req_goal == funding_goal, 9);
        assert!(current_amount == 0, 10);
        assert!(req_deadline == deadline, 11);
        assert!(status == 1, 12); // STATUS_ACTIVE
        assert!(vector::length(&req_wallets) == 2, 13);
        assert!(available_balance == 0, 14);
        
        // Test approved wallet functionality
        assert!(fund_smart::is_approved_wallet(1, signer::address_of(creator)), 15);
        assert!(fund_smart::is_approved_wallet(1, signer::address_of(donor1)), 16);
        assert!(!fund_smart::is_approved_wallet(1, signer::address_of(donor2)), 17);
        
        // Clean up
        coin::destroy_burn_cap(burn_cap);
        coin::destroy_mint_cap(mint_cap);
    }

    #[test(aptos_framework = @0x1, admin = @fundsmart, creator = @0x123, donor = @0x456)]
    fun test_donation_flow_success(
        aptos_framework: &signer,
        admin: &signer,
        creator: &signer,
        donor: &signer
    ) {
        // Initialize timestamp and coin
        timestamp::set_time_has_started_for_testing(aptos_framework);
        let (burn_cap, mint_cap) = aptos_coin::initialize_for_test(aptos_framework);
        
        // Create accounts
        account::create_account_for_test(signer::address_of(admin));
        account::create_account_for_test(signer::address_of(creator));
        account::create_account_for_test(signer::address_of(donor));
        
        // Mint some APT to donor for testing
        let coins = coin::mint<AptosCoin>(500000, &mint_cap);
        coin::register<AptosCoin>(donor);
        coin::deposit(signer::address_of(donor), coins);
        
        // Initialize module
        fund_smart::init_module_for_test(admin);
        
        // Create funding request
        let title = string::utf8(b"Test Fund");
        let description = string::utf8(b"Test Description");
        let funding_goal = 1000000;
        let deadline = timestamp::now_seconds() + 86400;
        let approved_wallets = vector[signer::address_of(creator)];
        let apt_metadata = fa_utils::get_apt_metadata();
        
        fund_smart::create_funding_request(
            creator,
            title,
            description,
            funding_goal,
            deadline,
            approved_wallets,
            apt_metadata
        );
        
        // Check initial donor balance
        let initial_balance = fa_utils::get_balance(signer::address_of(donor), apt_metadata);
        assert!(initial_balance == 500000, 1);
        
        // Make a donation
        let donation_amount = 250000;
        fund_smart::donate(donor, 1, donation_amount);
        
        // Verify donation was processed
        let (_, _, _, _, _, current_amount, _, status, _, _) = 
            fund_smart::get_funding_request(1);
        assert!(current_amount == donation_amount, 2);
        assert!(status == 1, 3); // Still STATUS_ACTIVE since goal not reached
        
        // Verify donor balance decreased
        let new_balance = fa_utils::get_balance(signer::address_of(donor), apt_metadata);
        assert!(new_balance == initial_balance - donation_amount, 5);
        
        // Make another donation to reach the goal
        fund_smart::donate(donor, 1, 750000);
        
        // Verify funding goal reached and status changed
        let (_, _, _, _, _, final_amount, _, final_status, _, _) = 
            fund_smart::get_funding_request(1);
        assert!(final_amount == 1000000, 6);
        assert!(final_status == 2, 7); // STATUS_FUNDED
        
        // Clean up
        coin::destroy_burn_cap(burn_cap);
        coin::destroy_mint_cap(mint_cap);
    }

    #[test(aptos_framework = @0x1, admin = @fundsmart, creator = @0x123)]
    #[expected_failure(abort_code = 4, location = fundsmart::fund_smart)]
    fun test_create_request_with_past_deadline_fails(
        aptos_framework: &signer,
        admin: &signer,
        creator: &signer
    ) {
        // Initialize timestamp
        timestamp::set_time_has_started_for_testing(aptos_framework);
        
        // Create accounts
        account::create_account_for_test(signer::address_of(admin));
        account::create_account_for_test(signer::address_of(creator));
        
        // Initialize module
        fund_smart::init_module_for_test(admin);
        
        // Try to create request with past deadline
        let title = string::utf8(b"Test Fund");
        let description = string::utf8(b"Test Description");
        let funding_goal = 1000000;
        let deadline = timestamp::now_seconds() - 1; // Past deadline
        let approved_wallets = vector[signer::address_of(creator)];
        let apt_metadata = fa_utils::get_apt_metadata();
        
        // This should fail
        fund_smart::create_funding_request(
            creator,
            title,
            description,
            funding_goal,
            deadline,
            approved_wallets,
            apt_metadata
        );
    }

    #[test(aptos_framework = @0x1, admin = @fundsmart, creator = @0x123, non_admin = @0x999)]
    #[expected_failure(abort_code = 2, location = fundsmart::fund_smart)]
    fun test_unauthorized_admin_action_fails(
        aptos_framework: &signer,
        admin: &signer,
        creator: &signer,
        non_admin: &signer
    ) {
        // Initialize timestamp
        timestamp::set_time_has_started_for_testing(aptos_framework);
        
        // Create accounts
        account::create_account_for_test(signer::address_of(admin));
        account::create_account_for_test(signer::address_of(creator));
        account::create_account_for_test(signer::address_of(non_admin));
        
        // Initialize module
        fund_smart::init_module_for_test(admin);
        
        // Create a funding request
        let title = string::utf8(b"Test Fund");
        let description = string::utf8(b"Test Description");
        let funding_goal = 1000000;
        let deadline = timestamp::now_seconds() + 86400;
        let approved_wallets = vector[signer::address_of(creator)];
        let apt_metadata = fa_utils::get_apt_metadata();
        
        fund_smart::create_funding_request(
            creator,
            title,
            description,
            funding_goal,
            deadline,
            approved_wallets,
            apt_metadata
        );
        
        // Try to update request status as non-admin (should fail)
        fund_smart::update_request_status(non_admin, 1, 4); // STATUS_CANCELLED
    }
}