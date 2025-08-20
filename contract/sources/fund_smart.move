module fundsmart::fund_smart {
    use std::signer;
    use std::vector;
    use std::string::String;
    use aptos_framework::event;
    use aptos_framework::timestamp;
    use aptos_framework::object::{Self, Object};
    use aptos_framework::primary_fungible_store;
    use aptos_framework::fungible_asset::Metadata;

    // Error codes
    /// Funding request not found
    const ENOT_FOUND: u64 = 1;
    /// Not authorized to perform this action
    const ENOT_AUTHORIZED: u64 = 2;
    /// Funding goal already reached
    const EGOAL_REACHED: u64 = 3;
    /// Funding deadline has passed
    const EDEADLINE_PASSED: u64 = 4;
    /// Invalid funding amount
    const EINVALID_AMOUNT: u64 = 5;
    /// Funding request is not active
    const ENOT_ACTIVE: u64 = 6;
    /// Invalid wallet address for spending
    const EINVALID_WALLET: u64 = 7;

    // Funding request status
    const STATUS_ACTIVE: u8 = 1;
    const STATUS_FUNDED: u8 = 2;
    const STATUS_COMPLETED: u8 = 3;
    const STATUS_CANCELLED: u8 = 4;

    // Platform data structure stored at platform address
    struct Platform has key {
        admin: address,
        funding_requests: vector<FundingRequest>,
        total_requests: u64,
        next_request_id: u64,
    }

    // Individual funding request - simplified to avoid object complexity
    struct FundingRequest has store, copy, drop {
        id: u64,
        creator: address,
        title: String,
        description: String,
        funding_goal: u64,
        current_amount: u64,
        deadline: u64,
        status: u8,
        approved_wallets: vector<address>,
        asset_metadata: Object<Metadata>,
        // For simplicity, funds will be held in creator's account initially
    }

    // Events
    #[event]
    struct FundingRequestCreated has drop, store {
        request_id: u64,
        creator: address,
        title: String,
        funding_goal: u64,
        deadline: u64,
        asset_type: address,
    }

    #[event]
    struct DonationMade has drop, store {
        request_id: u64,
        donor: address,
        amount: u64,
        new_total: u64,
    }

    #[event]
    struct FundsWithdrawn has drop, store {
        request_id: u64,
        recipient: address,
        amount: u64,
        remaining: u64,
    }

    #[event]
    struct RequestStatusChanged has drop, store {
        request_id: u64,
        old_status: u8,
        new_status: u8,
    }

    // Initialize the platform
    fun init_module(admin: &signer) {
        let platform = Platform {
            admin: signer::address_of(admin),
            funding_requests: vector::empty(),
            total_requests: 0,
            next_request_id: 1,
        };
        move_to(admin, platform);
    }

    // Test-only initialization function
    #[test_only]
    public fun init_module_for_test(admin: &signer) {
        init_module(admin);
    }

    // Create a new funding request
    public entry fun create_funding_request(
        creator: &signer,
        title: String,
        description: String,
        funding_goal: u64,
        deadline: u64,
        approved_wallets: vector<address>,
        asset_metadata: Object<Metadata>,
    ) acquires Platform {
        let creator_addr = signer::address_of(creator);
        let platform = borrow_global_mut<Platform>(@fundsmart);
        
        // Validate deadline
        assert!(deadline > timestamp::now_seconds(), EDEADLINE_PASSED);
        assert!(funding_goal > 0, EINVALID_AMOUNT);
        
        let request = FundingRequest {
            id: platform.next_request_id,
            creator: creator_addr,
            title,
            description,
            funding_goal,
            current_amount: 0,
            deadline,
            status: STATUS_ACTIVE,
            approved_wallets,
            asset_metadata,
        };
        
        // Update platform
        vector::push_back(&mut platform.funding_requests, request);
        platform.total_requests = platform.total_requests + 1;
        platform.next_request_id = platform.next_request_id + 1;
        
        // Emit event
        event::emit(FundingRequestCreated {
            request_id: request.id,
            creator: creator_addr,
            title,
            funding_goal,
            deadline,
            asset_type: object::object_address(&asset_metadata),
        });
    }

    // Donate to a funding request
    public entry fun donate(
        donor: &signer,
        request_id: u64,
        amount: u64,
    ) acquires Platform {
        let platform = borrow_global_mut<Platform>(@fundsmart);
        let donor_addr = signer::address_of(donor);
        
        // Find the request
        let i = 0;
        let len = vector::length(&platform.funding_requests);
        let found = false;
        while (i < len && !found) {
            let request = vector::borrow_mut(&mut platform.funding_requests, i);
            if (request.id == request_id) {
                found = true;
                
                // Validate request status and deadline
                assert!(request.status == STATUS_ACTIVE, ENOT_ACTIVE);
                assert!(timestamp::now_seconds() <= request.deadline, EDEADLINE_PASSED);
                assert!(amount > 0, EINVALID_AMOUNT);
                
                // Transfer funds from donor to request creator (simplified)
                primary_fungible_store::transfer(donor, request.asset_metadata, request.creator, amount);
                
                // Update request amount
                request.current_amount = request.current_amount + amount;
                
                // Check if funding goal is reached
                if (request.current_amount >= request.funding_goal) {
                    request.status = STATUS_FUNDED;
                    event::emit(RequestStatusChanged {
                        request_id: request.id,
                        old_status: STATUS_ACTIVE,
                        new_status: STATUS_FUNDED,
                    });
                };
                
                // Emit donation event
                event::emit(DonationMade {
                    request_id: request.id,
                    donor: donor_addr,
                    amount,
                    new_total: request.current_amount,
                });
            };
            i = i + 1;
        };
        assert!(found, ENOT_FOUND);
    }

    // Withdraw funds (only approved wallets)
    public entry fun withdraw_funds(
        requester: &signer,
        request_id: u64,
        recipient: address,
        amount: u64,
    ) acquires Platform {
        let platform = borrow_global_mut<Platform>(@fundsmart);
        let requester_addr = signer::address_of(requester);
        
        // Find the request
        let i = 0;
        let len = vector::length(&platform.funding_requests);
        let found = false;
        while (i < len && !found) {
            let request = vector::borrow(&platform.funding_requests, i);
            if (request.id == request_id) {
                found = true;
                
                // Validate authorization
                assert!(
                    requester_addr == request.creator || 
                    vector::contains(&request.approved_wallets, &requester_addr),
                    ENOT_AUTHORIZED
                );
                
                // Validate recipient is approved
                assert!(vector::contains(&request.approved_wallets, &recipient), EINVALID_WALLET);
                
                // Validate amount and status
                assert!(amount > 0, EINVALID_AMOUNT);
                assert!(request.status == STATUS_FUNDED || request.status == STATUS_ACTIVE, ENOT_ACTIVE);
                
                // Check available balance (creator holds the funds)
                let available_balance = primary_fungible_store::balance(request.creator, request.asset_metadata);
                assert!(amount <= available_balance, EINVALID_AMOUNT);
                
                // Transfer funds from creator to recipient
                primary_fungible_store::transfer(requester, request.asset_metadata, recipient, amount);
                
                let remaining_balance = primary_fungible_store::balance(request.creator, request.asset_metadata);
                
                // Emit withdrawal event
                event::emit(FundsWithdrawn {
                    request_id: request.id,
                    recipient,
                    amount,
                    remaining: remaining_balance,
                });
            };
            i = i + 1;
        };
        assert!(found, ENOT_FOUND);
    }

    // Admin function to approve/reject funding requests
    public entry fun update_request_status(
        admin: &signer,
        request_id: u64,
        new_status: u8,
    ) acquires Platform {
        let platform = borrow_global_mut<Platform>(@fundsmart);
        assert!(signer::address_of(admin) == platform.admin, ENOT_AUTHORIZED);
        
        let i = 0;
        let len = vector::length(&platform.funding_requests);
        let found = false;
        while (i < len && !found) {
            let request = vector::borrow_mut(&mut platform.funding_requests, i);
            if (request.id == request_id) {
                found = true;
                let old_status = request.status;
                request.status = new_status;
                
                event::emit(RequestStatusChanged {
                    request_id: request.id,
                    old_status,
                    new_status,
                });
            };
            i = i + 1;
        };
        assert!(found, ENOT_FOUND);
    }

    // View function to get funding request details
    #[view]
    public fun get_funding_request(request_id: u64): (
        u64, // id
        address, // creator
        String, // title
        String, // description
        u64, // funding_goal
        u64, // current_amount
        u64, // deadline
        u8, // status
        vector<address>, // approved_wallets
        u64, // available_balance
    ) acquires Platform {
        let platform = borrow_global<Platform>(@fundsmart);
        let i = 0;
        let len = vector::length(&platform.funding_requests);
        while (i < len) {
            let request = vector::borrow(&platform.funding_requests, i);
            if (request.id == request_id) {
                let available_balance = primary_fungible_store::balance(request.creator, request.asset_metadata);
                return (
                    request.id,
                    request.creator,
                    request.title,
                    request.description,
                    request.funding_goal,
                    request.current_amount,
                    request.deadline,
                    request.status,
                    request.approved_wallets,
                    available_balance,
                )
            };
            i = i + 1;
        };
        abort ENOT_FOUND
    }

    // View function to get all funding requests
    #[view]
    public fun get_all_funding_requests(): vector<FundingRequest> acquires Platform {
        let platform = borrow_global<Platform>(@fundsmart);
        platform.funding_requests
    }

    // View function to get platform stats
    #[view]
    public fun get_platform_stats(): (address, u64, u64) acquires Platform {
        let platform = borrow_global<Platform>(@fundsmart);
        (platform.admin, platform.total_requests, platform.next_request_id)
    }

    // View function to check if address is approved wallet for a request
    #[view]
    public fun is_approved_wallet(request_id: u64, wallet: address): bool acquires Platform {
        let platform = borrow_global<Platform>(@fundsmart);
        let i = 0;
        let len = vector::length(&platform.funding_requests);
        while (i < len) {
            let request = vector::borrow(&platform.funding_requests, i);
            if (request.id == request_id) {
                return vector::contains(&request.approved_wallets, &wallet)
            };
            i = i + 1;
        };
        false
    }
}