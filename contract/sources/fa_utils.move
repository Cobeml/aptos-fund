module fundsmart::fa_utils {
    use std::string::{Self, String};
    use aptos_framework::object::{Self, Object};
    use aptos_framework::fungible_asset::Metadata;
    use aptos_framework::primary_fungible_store;

    // Known fungible asset metadata addresses
    // APT
    const APT_METADATA_ADDRESS: address = @0x000000000000000000000000000000000000000000000000000000000000000a;
    
    // USDC (Testnet)
    const USDC_TESTNET_METADATA_ADDRESS: address = @0x69091fbab5f7d635ee7ac5098cf0c1efbe31d68fec0f2cd565e8d168daf52832;
    
    // USDT (Testnet)
    const USDT_TESTNET_METADATA_ADDRESS: address = @0x357b0b74bc833e95a115ad22604854d6b0fca151cecd94111770e5d6ffc9dc2b;

    // Get APT metadata object
    #[view]
    public fun get_apt_metadata(): Object<Metadata> {
        object::address_to_object<Metadata>(APT_METADATA_ADDRESS)
    }

    // Get USDC metadata object (testnet)
    #[view]
    public fun get_usdc_testnet_metadata(): Object<Metadata> {
        object::address_to_object<Metadata>(USDC_TESTNET_METADATA_ADDRESS)
    }

    // Get USDT metadata object (testnet)
    #[view]
    public fun get_usdt_testnet_metadata(): Object<Metadata> {
        object::address_to_object<Metadata>(USDT_TESTNET_METADATA_ADDRESS)
    }

    // Check if account has sufficient balance for a given asset
    #[view]
    public fun has_sufficient_balance(
        account: address,
        asset_metadata: Object<Metadata>,
        amount: u64
    ): bool {
        primary_fungible_store::balance(account, asset_metadata) >= amount
    }

    // Get account balance for a specific fungible asset
    #[view]
    public fun get_balance(
        account: address,
        asset_metadata: Object<Metadata>
    ): u64 {
        primary_fungible_store::balance(account, asset_metadata)
    }

    // Get asset symbol/name for display purposes
    #[view]
    public fun get_asset_symbol(asset_metadata: Object<Metadata>): String {
        let metadata_addr = object::object_address(&asset_metadata);
        if (metadata_addr == APT_METADATA_ADDRESS) {
            string::utf8(b"APT")
        } else if (metadata_addr == USDC_TESTNET_METADATA_ADDRESS) {
            string::utf8(b"USDC")
        } else if (metadata_addr == USDT_TESTNET_METADATA_ADDRESS) {
            string::utf8(b"USDT")
        } else {
            string::utf8(b"UNKNOWN")
        }
    }

    // Check if asset metadata address is supported
    #[view]
    public fun is_supported_asset(asset_metadata: Object<Metadata>): bool {
        let metadata_addr = object::object_address(&asset_metadata);
        metadata_addr == APT_METADATA_ADDRESS ||
        metadata_addr == USDC_TESTNET_METADATA_ADDRESS ||
        metadata_addr == USDT_TESTNET_METADATA_ADDRESS
    }
}